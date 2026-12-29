/** One work in an admin list: thumbnail, title, details and status, linking to its editor. */
import { Badge, Box, Group, Paper, Text, UnstyledButton } from '@mantine/core';
import { IconAlertTriangle, IconEyeOff } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { formatDimensions, formatPrice, imageUrl, pick, titlePlain } from '../../content/format';
import type { Work } from '../../content/schema';
import { linkProps } from '../router';
import { useHasErrors, useMediaUrl } from '../state';
import { AVAILABILITY_COLORS, AVAILABILITY_LABELS, KIND } from '../works';

type RowProps = {
  work: Work;
  /** Index in content.works (for validation paths). */
  index: number;
  /** Drag handle, before the thumbnail. */
  handle?: ReactNode;
  /** Extra badges, before the status ones. */
  badges?: ReactNode;
  /** Buttons at the end of the row. */
  actions?: ReactNode;
};

export function WorkRow({ work, index, handle, badges, actions }: RowProps) {
  const mediaUrl = useMediaUrl();
  const hasErrors = useHasErrors(`works.${index}.`);
  const image = work.images[0];
  const path = `${KIND[work.kind].path}/${work.id}`;
  const title = titlePlain(work, 'fr');
  const details =
    work.kind === 'artwork'
      ? [pick(work.medium, 'fr'), formatDimensions(work.dimensions), work.price ? formatPrice(work.price, 'fr') : '']
      : [work.venue ?? ''];

  return (
    <Paper withBorder p="xs" mb={6} radius="sm" className="lb-row">
      <Group gap="sm" wrap="nowrap" align="center">
        {handle}
        <UnstyledButton {...linkProps(path)} component="a" className="lb-row-link" aria-label={`Modifier ${title}`}>
          <Box className="lb-thumb" style={{ backgroundColor: image?.color ?? '#eee' }}>
            {image && <img src={imageUrl(mediaUrl, image, Math.min(...image.widths))} alt="" loading="lazy" />}
          </Box>
          <Box style={{ minWidth: 0 }}>
            <Text fw={500} fs={work.title.fr ? 'italic' : undefined} truncate>
              {title}
            </Text>
            <Text size="xs" c="dimmed" truncate>
              {work.id} · {work.year}
              {details.filter(Boolean).map((d) => ` · ${d}`)}
            </Text>
          </Box>
        </UnstyledButton>
        <Group gap={6} wrap="nowrap" className="lb-row-badges">
          {badges}
          {hasErrors && (
            <Badge color="red" variant="light" leftSection={<IconAlertTriangle size={12} />}>
              À corriger
            </Badge>
          )}
          {work.hidden && (
            <Badge color="gray" variant="outline" leftSection={<IconEyeOff size={12} />}>
              Masquée
            </Badge>
          )}
          {work.kind === 'artwork' && (
            <Badge color={AVAILABILITY_COLORS[work.availability]} variant="light">
              {AVAILABILITY_LABELS[work.availability]}
            </Badge>
          )}
        </Group>
        {actions}
      </Group>
    </Paper>
  );
}

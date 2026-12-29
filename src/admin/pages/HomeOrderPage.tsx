/**
 * Accueil: artworks and exhibitions in one list, exactly as on the home page. This is the only place
 * where the order is changed; the Œuvres and Expositions pages of the site follow it too.
 */
import { Badge, Box, Group, Select, Stack, Text, TextInput, Title } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useMemo, useState } from 'react';
import { MoveButtons, SortableList } from '../components/Sortable';
import { WorkRow } from '../components/WorkRow';
import { useContent } from '../state';
import { moveWork } from '../works';

const ALL = 'all';
const KIND_BADGE = {
  artwork: { label: 'Œuvre', color: 'gray' },
  exhibition: { label: 'Exposition', color: 'indigo' },
} as const;

export function HomeOrderPage() {
  const content = useContent();
  const [search, setSearch] = useState('');
  const [year, setYear] = useState<string>(ALL);

  const years = useMemo(() => [...new Set(content.works.map((w) => w.year))].sort((a, b) => b - a), [content.works]);
  const query = search.trim().toLowerCase();
  const visible = content.works.filter(
    (w) =>
      (!query || w.id.toLowerCase().includes(query) || `${w.title.fr} ${w.title.en}`.toLowerCase().includes(query)) &&
      (year === ALL || String(w.year) === year),
  );
  const filtered = visible.length !== content.works.length;

  const onMove = (from: number, to: number) => {
    const target = visible[to];
    const work = visible[from];
    if (work && target) moveWork(work.id, target.id, to < from ? 'up' : 'down');
  };

  return (
    <Stack gap="md">
      <div>
        <Title order={1}>Accueil</Title>
        <Text c="dimmed" size="sm">
          L’ordre ici est l’ordre du site : la page d’accueil montre tout, les pages Œuvres et Expositions suivent le
          même ordre.
        </Text>
      </div>

      <Group gap="sm" align="flex-end" wrap="wrap">
        <TextInput
          label="Rechercher"
          placeholder="Titre ou numéro (LB…)"
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
          style={{ flex: '1 1 220px' }}
        />
        <Select
          label="Année"
          data={[{ value: ALL, label: 'Toutes' }, ...years.map((y) => ({ value: String(y), label: String(y) }))]}
          value={year}
          onChange={(v) => setYear(v ?? ALL)}
          allowDeselect={false}
          w={130}
        />
      </Group>
      {filtered && (
        <Text size="xs" c="dimmed">
          Liste filtrée : un déplacement place l’élément juste avant ou après son voisin visible.
        </Text>
      )}

      {visible.length === 0 ? (
        <Text c="dimmed" ta="center" py="xl">
          Aucun résultat.
        </Text>
      ) : (
        <SortableList items={visible} getId={(w) => w.id} onMove={onMove} container={(rows) => <Box>{rows}</Box>}>
          {(work, position, handle) => (
            <WorkRow
              work={work}
              index={content.works.indexOf(work)}
              handle={handle}
              badges={
                <Badge color={KIND_BADGE[work.kind].color} variant="outline">
                  {KIND_BADGE[work.kind].label}
                </Badge>
              }
              actions={<MoveButtons index={position} count={visible.length} onMove={onMove} />}
            />
          )}
        </SortableList>
      )}
    </Stack>
  );
}

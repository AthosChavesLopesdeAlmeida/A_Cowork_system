// board-view.tsx
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  getFirstCollision,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import type { Board, Task } from '@cowork/shared';
import { Skeleton } from '@/components/ui/skeleton';
import { groupTaskIds, sortByPosition } from '@/lib/board-utils';
import { permissions } from '@/lib/permissions';
import { useMe } from '@/lib/queries/auth';
import { useColumns, useMoveColumn } from '@/lib/queries/columns';
import { useMoveTask, useTasks, useToggleCompletion } from '@/lib/queries/tasks';
import { ErrorState } from '../query-state';
import { AddColumnComposer } from './add-column-composer';
import { BoardColumn, ColumnPreview } from './board-column';
import { TaskCardView } from './task-card';
import { TaskDialog } from './task-dialog';

type Items = Record<string, string[]>;

export function BoardView({ board }: { board: Board }) {
  const canManage = permissions(board.role).canManage;
  const { data: me } = useMe();

  const columnsQuery = useColumns(board.id);
  const tasksQuery = useTasks(board.id);
  const toggleCompletion = useToggleCompletion(board.id);
  const moveTask = useMoveTask(board.id);
  const moveColumn = useMoveColumn(board.id);

  const columns = useMemo(() => sortByPosition(columnsQuery.data ?? []), [columnsQuery.data]);
  const tasksById = useMemo(
    () => new Map<string, Task>((tasksQuery.data ?? []).map((task) => [task.id, task])),
    [tasksQuery.data],
  );
  const baseItems = useMemo(() => groupTaskIds(columns, tasksQuery.data ?? []), [columns, tasksQuery.data]);
  const columnIds = useMemo(() => columns.map((column) => column.id), [columns]);

  // Durante o arraste de uma tarefa, o layout provisório fica aqui. Fora dele, vale o cache.
  const [dragItems, setDragItems] = useState<Items | null>(null);
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const items = dragItems ?? baseItems;

  const lastOverId = useRef<UniqueIdentifier | null>(null);
  const recentlyMoved = useRef(false);
  useEffect(() => {
    requestAnimationFrame(() => {
      recentlyMoved.current = false;
    });
  }, [items]);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const activeIsColumn = activeId != null && activeId in baseItems;
  const activeTask = activeId != null && !activeIsColumn ? tasksById.get(activeId as string) : undefined;
  const activeColumn = activeIsColumn ? columns.find((column) => column.id === activeId) : undefined;

  function findContainer(id: UniqueIdentifier): string | undefined {
    if (id in items) return id as string;
    return Object.keys(items).find((key) => items[key].includes(id as string));
  }

  const collisionDetection: CollisionDetection = useCallback(
    (args) => {
      // Arrastando uma coluna: só interessam as outras colunas
      if (activeId != null && activeId in items) {
        return closestCenter({
          ...args,
          droppableContainers: args.droppableContainers.filter((container) => container.id in items),
        });
      }

      const pointerIntersections = pointerWithin(args);
      const intersections = pointerIntersections.length > 0 ? pointerIntersections : rectIntersection(args);
      let overId = getFirstCollision(intersections, 'id');

      if (overId != null) {
        if (overId in items) {
          // Sobre uma coluna com tarefas: usa a tarefa mais próxima dentro dela
          const containerItems = items[overId as string];
          if (containerItems.length > 0) {
            const closest = closestCenter({
              ...args,
              droppableContainers: args.droppableContainers.filter(
                (container) => container.id !== overId && containerItems.includes(container.id as string),
              ),
            });
            overId = closest[0]?.id ?? overId;
          }
        }
        lastOverId.current = overId;
        return [{ id: overId }];
      }

      // Logo depois de trocar de coluna o layout muda; evita piscar usando o último alvo conhecido
      if (recentlyMoved.current) lastOverId.current = activeId;
      return lastOverId.current ? [{ id: lastOverId.current }] : [];
    },
    [activeId, items],
  );

  function resetDrag() {
    setActiveId(null);
    setDragItems(null);
  }

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(active.id);
    if (!(active.id in baseItems)) setDragItems(baseItems);
  }

  // Tarefa passando por cima de outra coluna: move o card para lá, só no layout provisório
  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over || activeIsColumn) return;
    const overId = over.id;
    const activeContainer = findContainer(active.id);
    const overContainer = findContainer(overId);
    if (!activeContainer || !overContainer || activeContainer === overContainer) return;

    setDragItems((current) => {
      const source = current ?? items;
      const activeItems = source[activeContainer];
      const overItems = source[overContainer];
      if (!activeItems?.includes(active.id as string) || !overItems) return source;

      let newIndex: number;
      if (overId in source) {
        newIndex = overItems.length;
      } else {
        const overIndex = overItems.indexOf(overId as string);
        const translated = active.rect.current.translated;
        const isBelow = translated != null && translated.top > over.rect.top + over.rect.height;
        newIndex = overIndex >= 0 ? overIndex + (isBelow ? 1 : 0) : overItems.length;
      }

      recentlyMoved.current = true;
      return {
        ...source,
        [activeContainer]: activeItems.filter((id) => id !== active.id),
        [overContainer]: [...overItems.slice(0, newIndex), active.id as string, ...overItems.slice(newIndex)],
      };
    });
  }

  function finishColumnDrag(columnId: string, overId: UniqueIdentifier | undefined) {
    if (overId == null || columnId === overId) return;
    const from = columnIds.indexOf(columnId);
    const to = columnIds.indexOf(overId as string);
    if (from < 0 || to < 0) return;

    const next = arrayMove(columnIds, from, to);
    const index = next.indexOf(columnId);
    moveColumn({ columnId, prevId: next[index - 1] ?? null, nextId: next[index + 1] ?? null });
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (activeIsColumn) {
      finishColumnDrag(active.id as string, over?.id);
      resetDrag();
      return;
    }

    const taskId = active.id as string;
    const task = tasksById.get(taskId);
    const activeContainer = findContainer(taskId);
    const overContainer = over ? findContainer(over.id) : undefined;

    // Solto fora de qualquer coluna: cancela e o card volta ao lugar de origem
    if (!over || !task || !activeContainer || !overContainer) {
      resetDrag();
      return;
    }

    let finalList = items[overContainer];
    const activeIndex = finalList.indexOf(taskId);
    const overIndex = finalList.indexOf(over.id as string);
    if (activeContainer === overContainer && overIndex >= 0 && activeIndex !== overIndex) {
      finalList = arrayMove(finalList, activeIndex, overIndex);
    }

    const index = finalList.indexOf(taskId);
    const unchanged = overContainer === task.columnId && baseItems[task.columnId]?.indexOf(taskId) === index;

    if (!unchanged) {
      // Os vizinhos que a API usa para calcular a posição final
      moveTask({
        taskId,
        columnId: overContainer,
        prevTaskId: finalList[index - 1] ?? null,
        nextTaskId: finalList[index + 1] ?? null,
      });
    }
    resetDrag();
  }

  const label = useCallback(
    (id: UniqueIdentifier) => {
      const column = columns.find((item) => item.id === id);
      if (column) return `a coluna ${column.name}`;
      const task = tasksById.get(id as string);
      return task ? `a tarefa ${task.title}` : 'o item';
    },
    [columns, tasksById],
  );

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Pegou ${label(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `Movendo ${label(active.id)} sobre ${label(over.id)}.` : undefined),
    onDragEnd: ({ active, over }) =>
      over ? `Soltou ${label(active.id)} sobre ${label(over.id)}.` : `Soltou ${label(active.id)} fora de uma coluna.`,
    onDragCancel: ({ active }) => `Movimento de ${label(active.id)} cancelado.`,
  };

  if (columnsQuery.isPending || tasksQuery.isPending) {
    return (
      <div className="mt-8 flex gap-4 overflow-hidden" aria-label="Carregando o quadro">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-72 w-72 shrink-0 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (columnsQuery.isError || tasksQuery.isError) {
    return (
      <div className="mt-8">
        <ErrorState
          error={columnsQuery.error ?? tasksQuery.error}
          onRetry={() => {
            void columnsQuery.refetch();
            void tasksQuery.refetch();
          }}
        />
      </div>
    );
  }

  const selectedTask = selectedTaskId ? tasksById.get(selectedTaskId) : undefined;
  const selectedColumn = selectedTask ? columns.find((column) => column.id === selectedTask.columnId) : undefined;

  return (
    <>
      {columns.length === 0 && (
        <p className="mt-8 text-sm text-neutral-600 dark:text-neutral-400">
          {canManage
            ? 'Este board ainda não tem colunas. Crie a primeira para começar.'
            : 'Este board ainda não tem colunas.'}
        </p>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              'Para mover, pressione espaço ou enter. Use as setas para escolher a posição, espaço para soltar e esc para cancelar.',
          },
        }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={resetDrag}
      >
        <div className="-mx-4 mt-6 overflow-x-auto px-4 pb-6 sm:-mx-6 sm:px-6">
          <div className="flex items-start gap-4">
            <SortableContext items={columnIds} strategy={horizontalListSortingStrategy}>
              {columns.map((column) => (
                <BoardColumn
                  key={column.id}
                  boardId={board.id}
                  column={column}
                  taskIds={items[column.id] ?? []}
                  tasksById={tasksById}
                  canManage={canManage}
                  onOpenTask={setSelectedTaskId}
                  onToggleTask={(task) =>
                    toggleCompletion.mutate({ taskId: task.id, completed: !task.completedAt })
                  }
                />
              ))}
            </SortableContext>
            {canManage && <AddColumnComposer boardId={board.id} />}
          </div>
        </div>

        <DragOverlay>
          {activeColumn ? (
            <ColumnPreview column={activeColumn} count={baseItems[activeColumn.id]?.length ?? 0} />
          ) : activeTask ? (
            <TaskCardView task={activeTask} overlay />
          ) : null}
        </DragOverlay>
      </DndContext>

      {selectedTask && (
        <TaskDialog
          key={selectedTask.id}
          boardId={board.id}
          task={selectedTask}
          columnName={selectedColumn?.name ?? ''}
          canManage={canManage}
          currentUserId={me?.id ?? ''}
          onClose={() => setSelectedTaskId(null)}
        />
      )}
    </>
  );
}
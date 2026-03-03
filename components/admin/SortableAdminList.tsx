"use client"

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical } from "lucide-react"

export interface SortableItemWithId {
  id: string
}

export interface DragHandleProps {
  attributes: object
  listeners?: object
}

export interface SortableRowProps {
  dragHandleProps: DragHandleProps
  isDragging: boolean
}

interface SortableAdminListProps<T extends SortableItemWithId> {
  items: T[]
  onReorder: (items: T[]) => void | Promise<void>
  children: (item: T, props: SortableRowProps) => React.ReactNode
}

function SortableRowInner<T extends SortableItemWithId>({
  item,
  children,
}: {
  item: T
  children: (props: SortableRowProps) => React.ReactNode
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style}>
      {children({
        dragHandleProps: { attributes, listeners },
        isDragging,
      })}
    </div>
  )
}

export function SortableAdminList<T extends SortableItemWithId>({
  items,
  onReorder,
  children,
}: SortableAdminListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = items.findIndex((i) => i.id === active.id)
    const newIndex = items.findIndex((i) => i.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return
    const newItems = arrayMove(items, oldIndex, newIndex)
    onReorder(newItems)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3">
          {items.map((item) => (
            <SortableRowInner key={item.id} item={item}>
              {(props) => children(item, props)}
            </SortableRowInner>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

/** Drag handle button to place inside sortable rows */
export function SortableDragHandle({ dragHandleProps }: { dragHandleProps: DragHandleProps }) {
  return (
    <button
      type="button"
      className="cursor-grab touch-none p-1 rounded hover:bg-muted active:cursor-grabbing"
      title="Drag to reorder"
      {...(dragHandleProps.attributes as React.HTMLAttributes<HTMLButtonElement>)}
      {...(dragHandleProps.listeners as React.HTMLAttributes<HTMLButtonElement>)}
    >
      <GripVertical className="h-4 w-4 text-muted-foreground" aria-hidden />
    </button>
  )
}

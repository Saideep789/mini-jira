"use client";

import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import { useEffect, useState } from "react";

import { toast } from "sonner";

import Column from "@/components/kanban/column";

import TaskCard from "@/components/kanban/task-card";

import TaskModal from "@/components/task/task-modal";

import { updateTaskStatus } from "@/lib/api";

import {
  COLUMN_CONFIG,
  Task,
  TaskStatus,
  isTaskStatus,
} from "@/types/task";

interface KanbanBoardProps {
  tasks: Task[];
  onTasksChange: (tasks: Task[]) => void;
  isLoading?: boolean;
}

export default function KanbanBoard({
  tasks,
  onTasksChange,
  isLoading = false,
}: KanbanBoardProps) {
  const [localTasks, setLocalTasks] =
    useState<Task[]>(tasks);

  const [activeTask, setActiveTask] =
    useState<Task | null>(null);

  const [selectedTask, setSelectedTask] =
    useState<Task | null>(null);

  const [isUpdating, setIsUpdating] =
    useState(false);

  useEffect(() => {
    setLocalTasks(tasks);
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const resolveTargetStatus = (
    overId: string | number
  ): TaskStatus | null => {
    if (isTaskStatus(overId)) {
      return overId;
    }

    const overTask = localTasks.find(
      (t) => t._id === overId
    );

    return overTask?.status ?? null;
  };

  const handleDragStart = (
    event: DragStartEvent
  ) => {
    const task = localTasks.find(
      (t) => t._id === event.active.id
    );

    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = async (
    event: DragEndEvent
  ) => {
    setActiveTask(null);

    const { active, over } = event;

    if (!over) {
      return;
    }

    const taskId = active.id as string;

    const newStatus = resolveTargetStatus(
      over.id
    );

    if (!newStatus) {
      return;
    }

    const task = localTasks.find(
      (t) => t._id === taskId
    );

    if (!task || task.status === newStatus) {
      return;
    }

    const previousTasks = [...localTasks];

    const optimisticTasks = localTasks.map(
      (t) =>
        t._id === taskId
          ? { ...t, status: newStatus }
          : t
    );

    setLocalTasks(optimisticTasks);
    onTasksChange(optimisticTasks);
    setIsUpdating(true);

    try {
      await updateTaskStatus(
        taskId,
        newStatus
      );
      toast.success("Task moved");
    } catch (error) {
      console.error(error);
      setLocalTasks(previousTasks);
      onTasksChange(previousTasks);
      toast.error("Failed to move task");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-10">
        {COLUMN_CONFIG.map((column) => (
          <div
            key={column.id}
            className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800 animate-pulse"
          >
            <div className="h-6 w-24 bg-zinc-800 rounded mb-5" />
            <div className="space-y-4">
              <div className="h-24 bg-zinc-800 rounded-xl" />
              <div className="h-24 bg-zinc-800 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div
          className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-10 ${
            isUpdating ? "pointer-events-none" : ""
          }`}
        >
          {COLUMN_CONFIG.map((column) => (
            <Column
              key={column.id}
              id={column.id}
              title={column.title}
              tasks={localTasks.filter(
                (task) =>
                  task.status === column.id
              )}
              onTaskClick={setSelectedTask}
              isUpdating={isUpdating}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="rotate-2 scale-105 shadow-2xl">
              <TaskCard
                task={activeTask}
                onClick={() => {}}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <TaskModal
        open={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        task={selectedTask}
        onUpdated={(updated) => {
          const next = localTasks.map((t) =>
            t._id === updated._id ? updated : t
          );
          setLocalTasks(next);
          onTasksChange(next);
          setSelectedTask(updated);
        }}
        onDeleted={(taskId) => {
          const next = localTasks.filter(
            (t) => t._id !== taskId
          );
          setLocalTasks(next);
          onTasksChange(next);
          setSelectedTask(null);
        }}
      />
    </>
  );
}

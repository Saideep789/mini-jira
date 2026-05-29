"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventClickArg } from "@fullcalendar/core";

interface Props {
  events: object[];
  onEventClick: (taskId: string) => void;
}

export default function FullCalendarWrapper({ events, onEventClick }: Props) {
  return (
    <FullCalendar
      plugins={[dayGridPlugin, interactionPlugin]}
      initialView="dayGridMonth"
      events={events}
      eventClick={(arg: EventClickArg) => {
        const taskId = arg.event.extendedProps?.taskId as string;
        if (taskId) onEventClick(taskId);
      }}
      headerToolbar={{
        left: "prev,next today",
        center: "title",
        right: "dayGridMonth,dayGridWeek",
      }}
      height="auto"
      eventDisplay="block"
      dayMaxEvents={3}
    />
  );
}

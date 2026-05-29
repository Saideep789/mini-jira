import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function TaskAvatar({
  name,
  size = "default",
}: {
  name?: string;
  size?: "default" | "sm" | "lg";
}) {
  const displayName = name || "Unassigned";

  return (
    <Avatar size={size}>
      <AvatarFallback className="bg-zinc-700 text-zinc-200 text-xs font-semibold">
        {getInitials(displayName)}
      </AvatarFallback>
    </Avatar>
  );
}

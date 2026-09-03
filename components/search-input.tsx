"use client";

import { useRef } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function SearchInput({
  name,
  defaultValue,
  placeholder,
}: {
  name: string;
  defaultValue: string;
  placeholder: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  return (
    <div className="relative">
      <Search className="text-berry absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      <Input
        ref={ref}
        type="text"
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        autoComplete="off"
        className="pl-9"
        onChange={() => {
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            ref.current?.form?.requestSubmit();
          }, 420);
        }}
      />
    </div>
  );
}

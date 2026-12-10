"use client";

import { useState } from "react";

import { serializeSpecFilterValue } from "./specFilter";

export function SpecFilterInput({
  id,
  attributeKey,
  value,
  type,
  className,
}: {
  id: string;
  attributeKey: string;
  value: string;
  type: "number" | "text";
  className: string;
}) {
  const [inputValue, setInputValue] = useState(value);
  const submittedValue = serializeSpecFilterValue(attributeKey, inputValue);

  return (
    <>
      <input
        id={id}
        type={type}
        value={inputValue}
        onChange={(event) => setInputValue(event.currentTarget.value)}
        className={className}
      />
      <input type="hidden" name="spec" value={submittedValue} disabled={!submittedValue} />
    </>
  );
}

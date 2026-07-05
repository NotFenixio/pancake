/*
 * This file is based on code from roarer-2
 * https://github.com/mybearworld/roarer-2
 *
 * Copyright (c) mybearworld
 * Modifications Copyright (c) 2026 Fen
 *
 * Licensed under the MIT License.
 * See the LICENSE file for the full license text.
 */

import {
  forwardRef,
  type ComponentPropsWithoutRef
} from "react";
import { twMerge } from "tailwind-merge";

export type InputProps = ComponentPropsWithoutRef<"input"> & { label: string };
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (props: InputProps, ref) => {
    const inputProps: Omit<InputProps, "label"> & { label?: string } = {
      ...props,
    };
    delete inputProps.label;
    return (
      <label className="flex flex-col">
        <span className="text-sm font-bold text-stone-700 dark:text-stone-300">
          {props.label}
        </span>
        <input
          {...inputProps}
          ref={ref}
          className={twMerge(
            "rounded-xl border border-stone-300 bg-stone-50 px-2 py-1 focus:ring-1 focus:ring-amber-800 focus:outline-0 disabled:opacity-70 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:placeholder-stone-500",
            props.className
          )}
        />
      </label>
    );
  }
);
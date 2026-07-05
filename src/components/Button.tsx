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

import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { twMerge } from "tailwind-merge";

export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  secondary?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ secondary, className, children, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        {...rest}
        className={twMerge(
          "px-2 py-1 border rounded-lg transition-[background-color] disabled:opacity-70 disabled:cursor-not-allowed",
          secondary
            ? "bg-gray-200 border-gray-400 dark:bg-gray-600 dark:border-gray-500 [&:not(:disabled):hover]:bg-gray-300 dark:[&:not(:disabled):hover]:bg-gray-700"
            : "bg-amber-800 border-amber-600 [&:not(:disabled):hover]:bg-amber-700",
          className
        )}
      >
        {children}
      </button>
    );
  }
);
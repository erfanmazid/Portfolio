import { forwardRef, useId } from "react";
import { InputProps } from "./type";

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, type, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = error ? inputId + "-error" : undefined;
    return (
      <div className="flex flex-col w-full gap-1">
        {label && (
          <label htmlFor={inputId} className="mb-1 text-sm font-medium text-white">{label}</label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          type={type}
          className={`w-full px-3 py-2 border rounded-lg bg-transparent outline-none transition-all ${
            error
              ? "border-red-500 focus:ring focus:ring-red-300"
              : "border-gray-300 focus:ring focus:ring-orenge-yellow"
          } ${className}`}
          {...props}
        />
        {error && <p id={errorId} className="text-red-500 text-xs mt-1">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;

const BUTTON =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md font-heading transition-[background-color,border-color,color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500 disabled:cursor-not-allowed disabled:opacity-50";
const MD = "px-5 py-3 text-base";
const SM = "px-4 py-2 text-sm";
const PRIMARY =
  "border border-purple-900 bg-gradient-to-br from-purple-700 via-purple-900 to-purple-950 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_10px_24px_-14px_rgba(88,28,135,0.9)] hover:from-purple-600 hover:via-purple-800";
const SECONDARY = "border border-purple-200 bg-white text-purple-950 hover:border-purple-600";

export const ui = {
  primary: `${BUTTON} ${MD} ${PRIMARY}`,
  secondary: `${BUTTON} ${MD} ${SECONDARY}`,
  secondarySmall: `${BUTTON} ${SM} ${SECONDARY}`,
  danger:
    "cursor-pointer font-heading text-sm text-red-700 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-50",
  label: "font-heading text-sm text-purple-950",
  input:
    "w-full rounded-md border border-purple-200 bg-white px-4 py-3 text-purple-950 outline-none transition-[border-color,box-shadow] focus:border-purple-600 focus:ring-4 focus:ring-purple-600/15",
  error: "text-sm text-red-700",
  tag: "rounded-md border border-purple-200 bg-purple-50 px-2.5 py-1 font-heading text-xs tracking-wide text-purple-900",
};

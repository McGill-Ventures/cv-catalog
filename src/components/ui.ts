const BUTTON =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700 disabled:cursor-not-allowed disabled:opacity-50";
const MD = "h-10 px-4 text-[15px]";
const SM = "h-8 px-3 text-sm";
const PRIMARY = "bg-purple-900 text-white hover:bg-purple-800";
const SECONDARY = "border border-slate-300 bg-white text-slate-900 hover:border-slate-400 hover:bg-slate-50";

export const ui = {
  primary: `${BUTTON} ${MD} ${PRIMARY}`,
  secondary: `${BUTTON} ${MD} ${SECONDARY}`,
  secondarySmall: `${BUTTON} ${SM} ${SECONDARY}`,
  danger: "cursor-pointer text-sm font-semibold text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50",
  title: "font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl",
  label: "text-sm font-semibold text-slate-900",
  input:
    "h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-[15px] text-slate-900 outline-none transition-[border-color,box-shadow] hover:border-slate-400 focus:border-purple-700 focus:ring-3 focus:ring-purple-700/15",
  error: "text-sm text-red-600",
  tag: "inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[13px] font-medium text-slate-700",
};

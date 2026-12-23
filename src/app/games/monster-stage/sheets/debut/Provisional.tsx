import { SheetHead } from "../SheetFrame";

/** Delete when the three screens of package 2 are made. */
export default function Provisional({ title, onClose }: { title: string; onClose: () => void }) {
  return <SheetHead title={title} onClose={onClose} />;
}

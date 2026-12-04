import { Skeleton } from "../Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-5 sm:px-6">
      <Skeleton />
    </div>
  );
}

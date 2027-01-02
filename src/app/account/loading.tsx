/**
 * Private pages only. Public pages have no loading.tsx on purpose: a loading
 * file makes Next.js send the page's content in a hidden block after the
 * footer and move it into place with JavaScript, so a crawler that doesn't
 * run scripts sees a skeleton instead of the content.
 */
export default function AccountLoading() {
  return (
    <div
      className="container mx-auto space-y-4 px-4 py-10 sm:px-6 md:py-14"
      aria-busy="true"
    >
      <div className="skeleton h-9 w-56 rounded" />
      <div className="skeleton h-4 w-72 max-w-full rounded" />
      <div className="skeleton h-48 w-full rounded-xl" />
    </div>
  );
}

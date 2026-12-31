// react-table v7 ships without types for plugin hooks, so the ones used in
// TableHOC (useSortBy, usePagination) have to be merged in by hand.
import {
  UsePaginationInstanceProps,
  UsePaginationState,
  UseSortByColumnProps,
  UseSortByInstanceProps,
  UseSortByState,
} from "react-table";

declare module "react-table" {
  export interface TableInstance<D extends object>
    extends UsePaginationInstanceProps<D>,
      UseSortByInstanceProps<D> {}

  export interface TableState<D extends object>
    extends UsePaginationState<D>,
      UseSortByState<D> {}

  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface ColumnInstance<D extends object>
    extends UseSortByColumnProps<D> {}
}

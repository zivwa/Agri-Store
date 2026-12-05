import type { ReactElement } from "react";

export function StorefrontLayout(): ReactElement;
export function HomePage(): ReactElement;
export function CatalogPage(props: { kits?: boolean; offers?: boolean }): ReactElement;
export function BrandsPage(): ReactElement;
export function CropExplorerPage(props: { kits?: boolean }): ReactElement;

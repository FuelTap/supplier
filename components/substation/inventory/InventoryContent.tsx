import LoadError from "@/components/admin/ui/LoadError";
import StationInventory from "@/components/substation/inventory/StationInventory";
import {
  createStationProduct,
  getStationProducts,
  updateStationProduct,
} from "@/lib/server/manager/products";

export default async function InventoryContent() {
  const result = await getStationProducts();
  console.log("data", result);
  if (!result.success) {
    return (
      <LoadError
        title={
          result.forbidden
            ? "Inventory access unavailable"
            : "We couldn't load your inventory"
        }
        message={result.message}
        showRetry={!result.forbidden}
        backHref={result.forbidden ? "/sub" : undefined}
      />
    );
  }

  return (
    <StationInventory
      products={result.data}
      createProductAction={createStationProduct}
      updateProductAction={updateStationProduct}
    />
  );
}

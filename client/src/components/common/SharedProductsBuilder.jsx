import { Package, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

/**
 * Reusable multi-product selector for Brands sharing products with Creators
 * in both Campaign Creation and Direct Hiring flows.
 */
export function SharedProductsBuilder({ products = [], onChange }) {
  const addProduct = () => {
    onChange([
      ...products,
      { name: "", quantity: 1, value: "", notes: "", returnRequired: false },
    ]);
  };

  const updateProduct = (idx, field, val) => {
    const next = [...products];
    next[idx] = { ...next[idx], [field]: val };
    onChange(next);
  };

  const removeProduct = (idx) => {
    onChange(products.filter((_, i) => i !== idx));
  };

  return (
    <div className="rounded-2xl border border-border/70 bg-secondary/15 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <Label className="text-xs font-semibold flex items-center gap-1.5">
            <Package className="h-3.5 w-3.5 text-[#BC1224] dark:text-[#E89609]" />
            Products to Share with Creator
          </Label>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Add products &amp; quantities you will send so the creator can shoot the reel/content.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={addProduct}
          className="h-7 rounded-full text-[11px] px-3 cursor-pointer shrink-0"
        >
          <Plus className="h-3 w-3 mr-1" /> Add Product
        </Button>
      </div>

      {products.length > 0 && (
        <div className="space-y-2 pt-1">
          {products.map((prod, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border bg-card p-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end"
            >
              <div className="sm:col-span-4 space-y-0.5">
                <span className="text-[10px] text-muted-foreground block">Product Name *</span>
                <Input
                  value={prod.name}
                  onChange={(e) => updateProduct(idx, "name", e.target.value)}
                  placeholder="e.g. Winter Hoodie"
                  className="h-8 text-xs rounded-lg"
                />
              </div>
              <div className="sm:col-span-2 space-y-0.5">
                <span className="text-[10px] text-muted-foreground block">Quantity</span>
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="1"
                  value={prod.quantity}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "");
                    updateProduct(idx, "quantity", digits === "" ? "" : Number(digits));
                  }}
                  onBlur={() => {
                    if (!prod.quantity || Number(prod.quantity) < 1) {
                      updateProduct(idx, "quantity", 1);
                    }
                  }}
                  className="h-8 text-xs rounded-lg"
                />
              </div>
              <div className="sm:col-span-2 space-y-0.5">
                <span className="text-[10px] text-muted-foreground block">Value (₹)</span>
                <Input
                  type="number"
                  min="0"
                  value={prod.value}
                  onChange={(e) => updateProduct(idx, "value", e.target.value)}
                  placeholder="e.g. 1500"
                  className="h-8 text-xs rounded-lg"
                />
              </div>
              <div className="sm:col-span-3 space-y-0.5">
                <span className="text-[10px] text-muted-foreground block">Size / Notes</span>
                <Input
                  value={prod.notes}
                  onChange={(e) => updateProduct(idx, "notes", e.target.value)}
                  placeholder="e.g. Size M, Black"
                  className="h-8 text-xs rounded-lg"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => removeProduct(idx)}
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                  title="Remove product"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="sm:col-span-12 pt-1 border-t border-border/40">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[11px] font-medium text-foreground select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(prod.returnRequired)}
                    onChange={(e) => updateProduct(idx, "returnRequired", e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-border accent-[#BC1224] dark:accent-[#E89609] cursor-pointer"
                  />
                  <span>Product must be returned back to brand after shoot (Paid collaboration)</span>
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

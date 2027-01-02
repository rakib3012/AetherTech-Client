"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { ApiError } from "@/lib/api/client";
import {
  BD_DISTRICTS,
  findDistrict,
  getDeliveryZoneForDistrict,
} from "@/lib/data/bdLocations";
import {
  useAdminOrderPickerProduct,
  useCreateAdminOrderCustom,
} from "@/lib/hooks/api/adminOrders";
import { useGetProductAutocomplete } from "@/lib/hooks/api/product/getProductAutocomplete";
import { buildVariantLabel, formatBdt } from "@/lib/orders/adminOrderState";
import type {
  AdminOrderCustomCreatePayload,
  AdminOrderDeliveryZone,
} from "@/lib/types/adminOrderTypes";
import {
  getBdPhoneValidationError,
  sanitizeBdPhoneInput,
} from "@/lib/validation/authSchemas";

export interface CustomOrderPrefillLine {
  variantId: number;
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPrice: string;
}

export interface CustomOrderPrefill {
  name?: string;
  phone?: string;
  district?: string;
  thana?: string;
  address?: string;
  lines?: CustomOrderPrefillLine[];
}

interface AdminOrderCustomFormProps {
  onCancel: () => void;
  onCreated: (orderId: number) => void;
  initialData?: CustomOrderPrefill | null;
  embedded?: boolean;
}

const SORTED_DISTRICTS = [...BD_DISTRICTS].sort((a, b) =>
  a.name.localeCompare(b.name),
);

const formatVariantStock = (stock: number | null) =>
  stock === null ? "Stock not tracked" : `${stock} available`;

export function AdminOrderCustomForm({
  onCancel,
  onCreated,
  initialData,
  embedded = false,
}: AdminOrderCustomFormProps) {
  const initialDistrictRaw = initialData?.district?.trim() ?? "";
  const initialDistrict =
    findDistrict(initialDistrictRaw)?.name ?? initialDistrictRaw;

  const [name, setName] = useState(initialData?.name?.trim() ?? "");
  const [phone, setPhone] = useState(
    initialData?.phone ? sanitizeBdPhoneInput(initialData.phone) : "",
  );
  const [district, setDistrict] = useState(initialDistrict);
  const [thana, setThana] = useState(initialData?.thana?.trim() ?? "");
  const [address, setAddress] = useState(initialData?.address?.trim() ?? "");
  const [note, setNote] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<AdminOrderDeliveryZone>(
    initialDistrict ? getDeliveryZoneForDistrict(initialDistrict) : "dhaka",
  );
  const [offersOptIn, setOffersOptIn] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [lines, setLines] = useState<CustomOrderPrefillLine[]>(
    initialData?.lines ?? [],
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [itemError, setItemError] = useState<string | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const phoneValidationError = getBdPhoneValidationError(phone);
  const showPhoneError =
    (phone.length > 0 || submitAttempted) && phoneValidationError !== null;

  const createOrder = useCreateAdminOrderCustom();
  const autocomplete = useGetProductAutocomplete({
    q: productSearch.trim(),
    limit: 8,
  });
  const productDetail = useAdminOrderPickerProduct(selectedSlug);

  const matchingDistrict = findDistrict(district);
  const districtOptions =
    district && !matchingDistrict
      ? [district, ...SORTED_DISTRICTS.map((entry) => entry.name)]
      : SORTED_DISTRICTS.map((entry) => entry.name);
  const baseThanas = matchingDistrict?.thanas ?? [];
  const thanaOptions =
    thana && !baseThanas.includes(thana)
      ? [thana, ...baseThanas]
      : [...baseThanas];
  const productVariants = productDetail.data?.variants ?? [];
  const variantItems = productVariants.map((variant) => ({
    value: String(variant.id),
    label: `${buildVariantLabel(variant.options, variant.sku)} — ${formatBdt(variant.price)} — ${formatVariantStock(variant.available_stock)}`,
  }));
  const deliveryZoneItems: Record<AdminOrderDeliveryZone, string> = {
    dhaka: "Dhaka",
    outside_dhaka: "Outside Dhaka",
  };
  const selectedVariant = productVariants.find(
    (variant) => String(variant.id) === selectedVariantId,
  );

  const handleAddItem = () => {
    setItemError(null);
    if (!productDetail.data || !selectedVariant) {
      setItemError("Choose an available variant.");
      return;
    }
    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1 || parsedQuantity > 999) {
      setItemError("Quantity must be between 1 and 999.");
      return;
    }
    if (lines.some((line) => line.variantId === selectedVariant.id)) {
      setItemError(
        "This variant is already in the order. Remove it before adding again.",
      );
      return;
    }
    setLines((current) => [
      ...current,
      {
        variantId: selectedVariant.id,
        productName: productDetail.data.name,
        variantLabel: buildVariantLabel(selectedVariant.options, selectedVariant.sku),
        quantity: parsedQuantity,
        unitPrice: selectedVariant.price,
      },
    ]);
    setSelectedVariantId("");
    setQuantity("1");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitAttempted(true);
    setFormError(null);
    const phoneError = getBdPhoneValidationError(phone);
    if (phoneError) {
      setFormError(phoneError);
      return;
    }
    if (lines.length === 0) {
      setFormError("Add at least one item before creating the order.");
      return;
    }
    const payload: AdminOrderCustomCreatePayload = {
      name: name.trim(),
      phone: phone.trim(),
      district: district.trim(),
      thana: thana.trim(),
      address: address.trim(),
      note: note.trim() || null,
      delivery_zone: deliveryZone,
      items: lines.map((line) => ({ variant_id: line.variantId, quantity: line.quantity })),
      offers_opt_in: offersOptIn,
    };
    try {
      const created = await createOrder.mutateAsync(payload);
      onCreated(created.id);
    } catch (error) {
      setFormError(
        error instanceof ApiError ? error.detail : "Could not create the custom order.",
      );
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="custom-order-name">Customer name</Label>
              <Input
                id="custom-order-name"
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
                autoComplete="off"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="custom-order-phone">Phone number</Label>
              <Input
                id="custom-order-phone"
                type="tel"
                inputMode="numeric"
                maxLength={11}
                pattern="01[3-9][0-9]{8}"
                value={phone}
                onChange={(event) =>
                  setPhone(sanitizeBdPhoneInput(event.currentTarget.value))
                }
                placeholder="01712345678"
                autoComplete="off"
                aria-invalid={showPhoneError}
                required
              />
              {showPhoneError ? (
                <p role="alert" className="text-sm text-destructive">
                  {phoneValidationError}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="custom-order-district">District</Label>
              <Select
                value={district || null}
                onValueChange={(value) => {
                  const nextDistrict = value ?? "";
                  setDistrict(nextDistrict);
                  setThana("");
                  if (nextDistrict) {
                    setDeliveryZone(getDeliveryZoneForDistrict(nextDistrict));
                  }
                }}
                required
              >
                <SelectTrigger id="custom-order-district">
                  <SelectValue placeholder="Select district" />
                </SelectTrigger>
                <SelectContent>
                  {districtOptions.map((entry) => (
                    <SelectItem key={entry} value={entry}>
                      {entry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="custom-order-thana">Thana / Upazila</Label>
              <Select
                value={thana || null}
                onValueChange={(value) => setThana(value ?? "")}
                disabled={!district || thanaOptions.length === 0}
                required
              >
                <SelectTrigger id="custom-order-thana">
                  <SelectValue placeholder="Select thana / upazila" />
                </SelectTrigger>
                <SelectContent>
                  {thanaOptions.map((entry) => (
                    <SelectItem key={entry} value={entry}>
                      {entry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="custom-order-address">Full address</Label>
              <Input
                id="custom-order-address"
                value={address}
                onChange={(event) => setAddress(event.currentTarget.value)}
                autoComplete="off"
                required
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="custom-order-note">Delivery note (optional)</Label>
              <Input
                id="custom-order-note"
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
                autoComplete="off"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="custom-order-zone">Delivery area</Label>
              <Select
                value={deliveryZone}
                items={deliveryZoneItems}
                onValueChange={(value) => {
                  if (value === "dhaka" || value === "outside_dhaka") {
                    setDeliveryZone(value);
                  }
                }}
              >
                <SelectTrigger id="custom-order-zone">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dhaka">Dhaka</SelectItem>
                  <SelectItem value="outside_dhaka">Outside Dhaka</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <label className="flex items-end gap-2 pb-2 text-sm">
              <input
                type="checkbox"
                checked={offersOptIn}
                onChange={(event) => setOffersOptIn(event.currentTarget.checked)}
                className="size-4 rounded border-input"
              />
              <span>Customer opted in for offers</span>
            </label>
          </div>

          <div className="space-y-4 rounded-lg border border-border p-4">
            <div>
              <h3 className="text-base font-semibold">Order items</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Search the active catalog, open a product, then choose a variant.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-order-product-search">Find products</Label>
              <Input
                id="custom-order-product-search"
                value={productSearch}
                onChange={(event) => setProductSearch(event.currentTarget.value)}
                placeholder="Search active products by name"
                autoComplete="off"
              />
            </div>

            {productSearch.trim() && autocomplete.isPending ? (
              <p className="text-sm text-muted-foreground">Searching...</p>
            ) : null}
            {autocomplete.isError ? (
              <p role="alert" className="text-sm text-destructive">
                {autocomplete.error.detail}
              </p>
            ) : null}
            {autocomplete.data && autocomplete.data.items.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {autocomplete.data.items.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setSelectedSlug(card.slug);
                      setSelectedVariantId("");
                      setItemError(null);
                    }}
                    className={`rounded-md border p-3 text-left text-sm transition-colors ${
                      selectedSlug === card.slug
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-muted/50"
                    }`}
                  >
                    <span className="block font-medium">{card.name}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {formatBdt(card.offer_price ?? card.price)}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
            {autocomplete.data &&
            autocomplete.data.items.length === 0 &&
            productSearch.trim() ? (
              <p className="text-sm text-muted-foreground">No matching active products found.</p>
            ) : null}
            {!productSearch.trim() && !selectedSlug ? (
              <p className="text-sm text-muted-foreground">Select product to load variants</p>
            ) : null}

            {selectedSlug ? (
              <div className="space-y-3 rounded-md bg-muted/40 p-3">
                {productDetail.isPending ? (
                  <p className="text-sm text-muted-foreground">Loading variants...</p>
                ) : null}
                {productDetail.isError ? (
                  <p role="alert" className="text-sm text-destructive">
                    Could not load variants for this product.
                  </p>
                ) : null}
                {productDetail.data ? (
                  <>
                    <p className="text-sm font-medium">{productDetail.data.name}</p>
                    <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
                      <div className="space-y-2">
                        <Label htmlFor="custom-order-variant">Variant</Label>
                        <Select
                          value={selectedVariantId || null}
                          items={variantItems}
                          onValueChange={(value) => setSelectedVariantId(value ?? "")}
                        >
                          <SelectTrigger id="custom-order-variant">
                            <SelectValue placeholder="Choose a variant" />
                          </SelectTrigger>
                          <SelectContent>
                            {variantItems.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="custom-order-quantity">Quantity</Label>
                        <Input
                          id="custom-order-quantity"
                          type="number"
                          min={1}
                          max={999}
                          value={quantity}
                          onChange={(event) => setQuantity(event.currentTarget.value)}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={!selectedVariant}
                        onClick={handleAddItem}
                      >
                        Add item
                      </Button>
                    </div>
                    {selectedVariant ? (
                      <p className="text-xs text-muted-foreground">
                        Unit price: {formatBdt(selectedVariant.price)}
                      </p>
                    ) : null}
                  </>
                ) : null}
              </div>
            ) : null}

            {itemError ? (
              <p role="alert" className="text-sm text-destructive">
                {itemError}
              </p>
            ) : null}

            {lines.length === 0 ? (
              <p className="rounded-md border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                Add at least one variant to the order.
              </p>
            ) : (
              <ul className="divide-y divide-border rounded-md border border-border">
                {lines.map((line) => (
                  <li
                    key={line.variantId}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{line.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {line.variantLabel} · {formatBdt(line.unitPrice)} × {line.quantity}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setLines((current) =>
                          current.filter((entry) => entry.variantId !== line.variantId),
                        )
                      }
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {formError ? (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={createOrder.isPending}>
              {createOrder.isPending ? "Creating order..." : "Create order"}
            </Button>
          </div>
        </form>
  );

  if (embedded) {
    return formContent;
  }

  return (
    <Card>
      <CardHeader className="gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-lg">
            <h2>Create custom order</h2>
          </CardTitle>
          <CardDescription className="mt-1">
            Prices, delivery charge and stock holds are calculated by the server. The order starts as Pending.
          </CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </CardHeader>
      <CardContent>{formContent}</CardContent>
    </Card>
  );
}

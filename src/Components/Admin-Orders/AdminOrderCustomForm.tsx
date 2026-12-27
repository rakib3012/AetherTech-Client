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
import { BD_DISTRICTS } from "@/lib/data/bdLocations";
import {
  useAdminOrderPickerProduct,
  useCreateAdminOrderCustom,
} from "@/lib/hooks/api/adminOrders";
import { useGetProductAutocomplete } from "@/lib/hooks/api/product/getProductAutocomplete";
import { en } from "@/lib/i18n/en";
import { buildVariantLabel, formatBdt } from "@/lib/orders/adminOrderState";
import type {
  AdminOrderCustomCreatePayload,
  AdminOrderDeliveryZone,
} from "@/lib/types/adminOrderTypes";
import {
  getBdPhoneValidationError,
  sanitizeBdPhoneInput,
} from "@/lib/validation/authSchemas";

interface CustomOrderLine {
  variantId: number;
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPrice: string;
}

interface AdminOrderCustomFormProps {
  onCancel: () => void;
  onCreated: (orderId: number) => void;
}

const copy = en.adminOrders.customOrder;

export function AdminOrderCustomForm({ onCancel, onCreated }: AdminOrderCustomFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [thana, setThana] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<AdminOrderDeliveryZone>("dhaka");
  const [offersOptIn, setOffersOptIn] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [lines, setLines] = useState<CustomOrderLine[]>([]);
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

  const matchingDistrict = BD_DISTRICTS.find(
    (entry) => entry.name.toLowerCase() === district.trim().toLowerCase(),
  );
  const thanaOptions = matchingDistrict?.thanas ?? [];
  const productVariants = productDetail.data?.variants ?? [];
  const variantItems = productVariants.map((variant) => ({
    value: String(variant.id),
    label: `${buildVariantLabel(variant.options, variant.sku)} — ${formatBdt(variant.price)} — ${copy.variantStock(variant.available_stock)}`,
  }));
  const deliveryZoneItems: Record<AdminOrderDeliveryZone, string> = {
    dhaka: copy.dhaka,
    outside_dhaka: copy.outsideDhaka,
  };
  const selectedVariant = productVariants.find(
    (variant) => String(variant.id) === selectedVariantId,
  );

  const handleAddItem = () => {
    setItemError(null);
    if (!productDetail.data || !selectedVariant) {
      setItemError(copy.variantUnavailable);
      return;
    }
    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1 || parsedQuantity > 999) {
      setItemError(copy.quantityLabel + " must be between 1 and 999.");
      return;
    }
    if (lines.some((line) => line.variantId === selectedVariant.id)) {
      setItemError(copy.duplicateItem);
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
      setFormError(copy.needItem);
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
      setFormError(error instanceof ApiError ? error.detail : copy.createError);
    }
  };

  return (
    <Card>
      <CardHeader className="gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-lg">
            <h2>{copy.title}</h2>
          </CardTitle>
          <CardDescription className="mt-1">{copy.subtitle}</CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          {copy.cancel}
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="custom-order-name">{copy.nameLabel}</Label>
              <Input
                id="custom-order-name"
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
                autoComplete="off"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="custom-order-phone">{copy.phoneLabel}</Label>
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
              <Label htmlFor="custom-order-district">{copy.districtLabel}</Label>
              <Select
                value={district || null}
                onValueChange={(value) => {
                  const nextDistrict = value ?? "";
                  setDistrict(nextDistrict);
                  setThana("");
                  if (nextDistrict) {
                    setDeliveryZone(
                      nextDistrict === "Dhaka" ? "dhaka" : "outside_dhaka",
                    );
                  }
                }}
                required
              >
                <SelectTrigger id="custom-order-district">
                  <SelectValue placeholder="Select district" />
                </SelectTrigger>
                <SelectContent>
                  {BD_DISTRICTS.map((entry) => (
                    <SelectItem key={entry.name} value={entry.name}>
                      {entry.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="custom-order-thana">{copy.thanaLabel}</Label>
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
              <Label htmlFor="custom-order-address">{copy.addressLabel}</Label>
              <Input
                id="custom-order-address"
                value={address}
                onChange={(event) => setAddress(event.currentTarget.value)}
                autoComplete="off"
                required
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="custom-order-note">{copy.noteLabel}</Label>
              <Input
                id="custom-order-note"
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
                autoComplete="off"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="custom-order-zone">{copy.deliveryZoneLabel}</Label>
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
                  <SelectItem value="dhaka">{copy.dhaka}</SelectItem>
                  <SelectItem value="outside_dhaka">{copy.outsideDhaka}</SelectItem>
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
              <span>{copy.offersOptInLabel}</span>
            </label>
          </div>

          <div className="space-y-4 rounded-lg border border-border p-4">
            <div>
              <h3 className="text-base font-semibold">{copy.itemsHeading}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{copy.searchHint}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-order-product-search">{copy.productSearchLabel}</Label>
              <Input
                id="custom-order-product-search"
                value={productSearch}
                onChange={(event) => setProductSearch(event.currentTarget.value)}
                placeholder={copy.productSearchPlaceholder}
                autoComplete="off"
              />
            </div>

            {productSearch.trim() && autocomplete.isPending ? (
              <p className="text-sm text-muted-foreground">{copy.searching}</p>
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
              <p className="text-sm text-muted-foreground">{copy.noProductResults}</p>
            ) : null}
            {!productSearch.trim() && !selectedSlug ? (
              <p className="text-sm text-muted-foreground">{copy.selectProduct}</p>
            ) : null}

            {selectedSlug ? (
              <div className="space-y-3 rounded-md bg-muted/40 p-3">
                {productDetail.isPending ? (
                  <p className="text-sm text-muted-foreground">{copy.loadingVariants}</p>
                ) : null}
                {productDetail.isError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {copy.variantsUnavailable}
                  </p>
                ) : null}
                {productDetail.data ? (
                  <>
                    <p className="text-sm font-medium">{productDetail.data.name}</p>
                    <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
                      <div className="space-y-2">
                        <Label htmlFor="custom-order-variant">{copy.variantLabel}</Label>
                        <Select
                          value={selectedVariantId || null}
                          items={variantItems}
                          onValueChange={(value) => setSelectedVariantId(value ?? "")}
                        >
                          <SelectTrigger id="custom-order-variant">
                            <SelectValue placeholder={copy.chooseVariant} />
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
                        <Label htmlFor="custom-order-quantity">{copy.quantityLabel}</Label>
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
                        {copy.addItem}
                      </Button>
                    </div>
                    {selectedVariant ? (
                      <p className="text-xs text-muted-foreground">
                        {copy.unitPrice}: {formatBdt(selectedVariant.price)}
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
                {copy.emptyItems}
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
                      {copy.removeItem}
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

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={createOrder.isPending}>
              {createOrder.isPending ? copy.submitting : copy.submit}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              {copy.cancel}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

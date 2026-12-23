"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import { useEditAdminOrder } from "@/lib/hooks/api/adminOrders";
import { en } from "@/lib/i18n/en";
import { canEditCustomerFields } from "@/lib/orders/adminOrderState";
import type { AdminOrderDetail, AdminOrderEditPayload } from "@/lib/types/adminOrderTypes";

const copy = en.adminOrders.detail;

interface AdminOrderEditFormProps {
  order: AdminOrderDetail;
  role: string;
}

export function AdminOrderEditForm({ order, role }: AdminOrderEditFormProps) {
  const canEditCustomer = canEditCustomerFields(role);
  const [name, setName] = useState(order.name);
  const [phone, setPhone] = useState(order.phone);
  const [district, setDistrict] = useState(order.district);
  const [thana, setThana] = useState(order.thana);
  const [address, setAddress] = useState(order.address);
  const [note, setNote] = useState(order.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const editOrder = useEditAdminOrder();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaved(false);
    const payload: AdminOrderEditPayload = canEditCustomer
      ? {
          name: name.trim(),
          phone: phone.trim(),
          district: district.trim(),
          thana: thana.trim(),
          address: address.trim(),
          note: note.trim() || null,
        }
      : {
          address: address.trim(),
          note: note.trim() || null,
        };
    try {
      await editOrder.mutateAsync({ orderId: order.id, payload });
      setSaved(true);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.detail : copy.editError);
    }
  };

  return (
    <Card className="print:hidden">
      <CardHeader>
        <CardTitle className="text-lg">
          <h2>{copy.editHeading}</h2>
        </CardTitle>
        <CardDescription>
          {canEditCustomer ? copy.editHintAdmin : copy.editHintOperator}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">{en.adminOrders.customOrder.nameLabel}</Label>
              <Input
                id="edit-name"
                value={name}
                disabled={!canEditCustomer}
                onChange={(event) => setName(event.currentTarget.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-phone">{en.adminOrders.customOrder.phoneLabel}</Label>
              <Input
                id="edit-phone"
                value={phone}
                disabled={!canEditCustomer}
                onChange={(event) => setPhone(event.currentTarget.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-district">{en.adminOrders.customOrder.districtLabel}</Label>
              <Input
                id="edit-district"
                value={district}
                disabled={!canEditCustomer}
                onChange={(event) => setDistrict(event.currentTarget.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-thana">{en.adminOrders.customOrder.thanaLabel}</Label>
              <Input
                id="edit-thana"
                value={thana}
                disabled={!canEditCustomer}
                onChange={(event) => setThana(event.currentTarget.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="edit-address">{en.adminOrders.customOrder.addressLabel}</Label>
              <Input
                id="edit-address"
                value={address}
                onChange={(event) => setAddress(event.currentTarget.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="edit-note">{en.adminOrders.customOrder.noteLabel}</Label>
              <Input
                id="edit-note"
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
              />
            </div>
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          {saved ? (
            <p role="status" className="text-sm text-muted-foreground">
              {copy.editSaved}
            </p>
          ) : null}
          <Button type="submit" disabled={editOrder.isPending}>
            {editOrder.isPending ? copy.saving : copy.saveChanges}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

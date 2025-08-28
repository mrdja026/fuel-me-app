"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { PermissionGate } from "@/components/auth/permission-gate";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PERMISSIONS } from "@/lib/permissions";
import { Plus, Edit, Trash2, Filter } from "lucide-react";

interface Order {
  id: number;
  title: string;
  description: string;
  amount: number;
  status: string;
  createdAt: string;
  user?: {
    id: number;
    email: string;
  };
}

interface User {
  id: number;
  email: string;
  dateRegistered: string;
  role?: {
    id: number;
    name: string;
    permissions: string[];
  };
}

interface OrdersPageClientProps {
  orders: Order[];
  currentUser: User;
}

export function OrdersPageClient({
  orders: initialOrders,
  currentUser: _currentUser,
}: OrdersPageClientProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const { hasPermission } = useAuth();

  useEffect(() => {
    // Show filters only if user has ORDERS_FILTER permission (not for 'user' role)
    setShowFilters(hasPermission(PERMISSIONS.ORDERS_FILTER));
  }, [hasPermission]);

  const handleDelete = (orderId: number) => {
    console.log(`Deleting order ${orderId}`);
    // In real app, this would call the API
    setOrders(orders.filter((order) => order.id !== orderId));
  };

  const filteredOrders = statusFilter
    ? orders.filter((order) => order.status === statusFilter)
    : orders;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground">Manage fuel delivery orders</p>
        </div>

        <PermissionGate permissions={PERMISSIONS.ORDERS_CREATE}>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create New Order
          </Button>
        </PermissionGate>
      </div>

      {showFilters && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="status-filter">Status</Label>
                <select
                  id="status-filter"
                  className="w-full mt-1 p-2 border rounded-md"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {filteredOrders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{order.title}</CardTitle>
                  <CardDescription>{order.description}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <PermissionGate permissions={PERMISSIONS.ORDERS_UPDATE}>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Edit className="h-4 w-4" />
                      Edit
                    </Button>
                  </PermissionGate>

                  <PermissionGate permissions={PERMISSIONS.ORDERS_DELETE}>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="gap-2"
                      onClick={() => handleDelete(order.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </PermissionGate>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm font-medium">Amount</p>
                  <p className="text-lg">${order.amount.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Status</p>
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      order.status === "completed"
                        ? "bg-green-100 text-green-800"
                        : order.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : order.status === "in_progress"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {order.status.replace("_", " ")}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">Customer</p>
                  <p className="text-sm">{order.user?.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Created</p>
                  <p className="text-sm">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No orders found</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

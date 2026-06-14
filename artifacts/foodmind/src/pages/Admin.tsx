import { useState } from "react";
import { 
  useGetAdminStats, 
  useListTrucks, 
  useListOrders,
  useListBookings,
  useCreateTruck, 
  useUpdateTruck, 
  useDeleteTruck,
  useUpdateOrderStatus,
  useUpdateBookingStatus,
  getGetAdminStatsQueryKey,
  getListTrucksQueryKey,
  getListOrdersQueryKey,
  getListBookingsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, DollarSign, Store, Utensils, TrendingUp, Calendar, Trash2, Edit } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: trucks, isLoading: trucksLoading } = useListTrucks();
  const { data: orders, isLoading: ordersLoading } = useListOrders();
  const { data: bookings, isLoading: bookingsLoading } = useListBookings();

  const createTruck = useCreateTruck();
  const updateTruck = useUpdateTruck();
  const deleteTruck = useDeleteTruck();
  const updateOrderStatus = useUpdateOrderStatus();
  const updateBookingStatus = useUpdateBookingStatus();

  // Dialog states
  const [isTruckDialogOpen, setIsTruckDialogOpen] = useState(false);
  const [editingTruck, setEditingTruck] = useState<any>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "", cuisine: "", description: "", location: "", imageUrl: "", tags: "", priceRange: "$", isOpen: false
  });

  const handleTruckSubmit = () => {
    const payload = {
      ...formData,
      tags: formData.tags.split(",").map(t => t.trim()).filter(Boolean)
    };

    if (editingTruck) {
      updateTruck.mutate({ id: editingTruck.id, data: payload }, {
        onSuccess: () => {
          toast({ title: "Truck updated" });
          queryClient.invalidateQueries({ queryKey: getListTrucksQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
          setIsTruckDialogOpen(false);
          setEditingTruck(null);
        }
      });
    } else {
      createTruck.mutate({ data: payload }, {
        onSuccess: () => {
          toast({ title: "Truck created" });
          queryClient.invalidateQueries({ queryKey: getListTrucksQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
          setIsTruckDialogOpen(false);
        }
      });
    }
  };

  const handleEditClick = (truck: any) => {
    setEditingTruck(truck);
    setFormData({
      name: truck.name,
      cuisine: truck.cuisine,
      description: truck.description,
      location: truck.location,
      imageUrl: truck.imageUrl || "",
      tags: truck.tags?.join(", ") || "",
      priceRange: truck.priceRange || "$",
      isOpen: truck.isOpen
    });
    setIsTruckDialogOpen(true);
  };

  const handleDeleteTruck = (id: number) => {
    if (confirm("Are you sure you want to delete this truck?")) {
      deleteTruck.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Truck deleted" });
          queryClient.invalidateQueries({ queryKey: getListTrucksQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
        }
      });
    }
  };

  const handleOrderStatus = (id: number, status: any) => {
    updateOrderStatus.mutate({ id, data: { status } }, {
      onSuccess: () => {
        toast({ title: "Order status updated" });
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      }
    });
  };

  const handleBookingStatus = (id: number, status: any) => {
    updateBookingStatus.mutate({ id, data: { status } }, {
      onSuccess: () => {
        toast({ title: "Booking status updated" });
        queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
      }
    });
  };

  const COLORS = ['#f97316', '#eab308', '#ef4444', '#8b5cf6', '#10b981'];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage platform operations and view analytics</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-8 bg-muted/50 p-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trucks">Food Trucks</TabsTrigger>
          <TabsTrigger value="orders">All Orders</TabsTrigger>
          <TabsTrigger value="bookings">All Bookings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          {statsLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : stats ? (
            <>
              {/* Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <DollarSign className="h-4 w-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">${stats.totalRevenue.toFixed(2)}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Active Trucks</CardTitle>
                    <Store className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.openTrucks} <span className="text-sm font-normal text-muted-foreground">/ {stats.totalTrucks} total</span></div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.totalOrders}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.totalBookings}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Cuisine Distribution</CardTitle>
                    <CardDescription>Breakdown of truck cuisines across the platform</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.cuisineBreakdown}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="count"
                          nameKey="cuisine"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {stats.cuisineBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip formatter={(value, name, props) => [`${value} trucks`, name]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Cuisine Bar Chart</CardTitle>
                  </CardHeader>
                  <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.cuisineBreakdown}>
                        <XAxis dataKey="cuisine" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                        <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                        <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </>
          ) : null}
        </TabsContent>

        <TabsContent value="trucks">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Manage Food Trucks</CardTitle>
              <Dialog open={isTruckDialogOpen} onOpenChange={setIsTruckDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => {
                    setEditingTruck(null);
                    setFormData({ name: "", cuisine: "", description: "", location: "", imageUrl: "", tags: "", priceRange: "$", isOpen: false });
                  }}>
                    Add New Truck
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingTruck ? "Edit Truck" : "Add New Truck"}</DialogTitle>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-4 py-4">
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label>Cuisine</Label>
                      <Input value={formData.cuisine} onChange={e => setFormData({...formData, cuisine: e.target.value})} />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Description</Label>
                      <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label>Image URL</Label>
                      <Input value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label>Tags (comma separated)</Label>
                      <Input value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} placeholder="Spicy, Vegan, Quick" />
                    </div>
                    <div className="space-y-2 flex flex-col justify-end pb-2">
                      <div className="flex items-center gap-2">
                        <Switch id="is-open" checked={formData.isOpen} onCheckedChange={c => setFormData({...formData, isOpen: c})} />
                        <Label htmlFor="is-open">Currently Open</Label>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleTruckSubmit} disabled={createTruck.isPending || updateTruck.isPending}>
                      Save Truck
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {trucksLoading ? <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Cuisine</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trucks?.map(truck => (
                      <TableRow key={truck.id}>
                        <TableCell className="font-medium">{truck.name}</TableCell>
                        <TableCell>{truck.cuisine}</TableCell>
                        <TableCell>
                          <Badge variant={truck.isOpen ? "default" : "secondary"} className={truck.isOpen ? "bg-green-500" : ""}>
                            {truck.isOpen ? "Open" : "Closed"}
                          </Badge>
                        </TableCell>
                        <TableCell>{truck.location}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleEditClick(truck)}><Edit className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteTruck(truck.id)}><Trash2 className="w-4 h-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>All Orders</CardTitle>
            </CardHeader>
            <CardContent>
              {ordersLoading ? <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Truck</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders?.map(order => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs">{order.orderCode}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>{order.truckName}</TableCell>
                        <TableCell>{order.customerName}</TableCell>
                        <TableCell>${order.total.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`
                            ${order.status === 'completed' ? 'border-green-500 text-green-500' : ''}
                            ${order.status === 'cancelled' ? 'border-red-500 text-red-500' : ''}
                            ${['preparing', 'ready'].includes(order.status) ? 'border-primary text-primary' : ''}
                          `}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Select defaultValue={order.status} onValueChange={(val) => handleOrderStatus(order.id, val)}>
                            <SelectTrigger className="w-[140px] h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="confirmed">Confirmed</SelectItem>
                              <SelectItem value="preparing">Preparing</SelectItem>
                              <SelectItem value="ready">Ready</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <CardTitle>All Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              {bookingsLoading ? <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date / Time</TableHead>
                      <TableHead>Truck</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Party Size</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings?.map(booking => (
                      <TableRow key={booking.id}>
                        <TableCell>{booking.date} at {booking.time}</TableCell>
                        <TableCell>{booking.truckName}</TableCell>
                        <TableCell>{booking.customerName} ({booking.phone})</TableCell>
                        <TableCell>{booking.partySize} ppl</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`
                            ${booking.status === 'confirmed' ? 'border-green-500 text-green-500' : ''}
                            ${booking.status === 'rejected' || booking.status === 'cancelled' ? 'border-red-500 text-red-500' : ''}
                          `}>
                            {booking.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Select defaultValue={booking.status} onValueChange={(val) => handleBookingStatus(booking.id, val)}>
                            <SelectTrigger className="w-[140px] h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="confirmed">Confirmed</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

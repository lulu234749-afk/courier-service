"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useOrders } from "@/lib/orders-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";

interface ChatMessage {
  id: number;
  order_id: number;
  sender_id: number;
  sender_role: string;
  sender_name: string;
  message: string;
  created_at: string;
}

export default function CustomerSupportPage() {
  const { user } = useAuth();
  const { orders } = useOrders();
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchMessages = async (orderId: string) => {
    try {
      const response = await fetch(`/api/chat?orderId=${encodeURIComponent(orderId)}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      } else {
         
        console.error("Failed to fetch messages, status:", response.status);
        setMessages([]);
      }
    } catch (err) {
      // log the caught error so ESLint doesn't complain
       
      console.error("Failed to fetch messages:", err);
      setMessages([]);
    }
  };

  useEffect(() => {
    if (selectedOrderId) {
      fetchMessages(selectedOrderId);
      // Poll for new messages every 3 seconds
      const interval = setInterval(() => fetchMessages(selectedOrderId), 3000);
      return () => clearInterval(interval);
    }
    return;
  }, [selectedOrderId]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedOrderId || !user) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrderId,
          senderId: user.id,
          senderRole: user.role,
          message: newMessage.trim(),
        }),
      });

      if (response.ok) {
        setNewMessage("");
        await fetchMessages(selectedOrderId);
        toast.success("Message sent");
      } else {
        // try to surface server error
        const data = await response.json().catch(() => null);
        toast.error(data?.error || "Failed to send message");
      }
    } catch (err) {
      // use and log the error so ESLint doesn't flag an unused variable
       
      console.error("Failed to send message:", err);
      toast.error("Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };

  const selectedOrder = orders.find((o) => String(o.id) === selectedOrderId);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Customer Support</h1>
        <p className="text-muted-foreground">Chat with admin about your orders</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Your Orders</CardTitle>
            <CardDescription>Select an order to start chatting</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedOrderId} onValueChange={setSelectedOrderId}>
              <SelectTrigger>
                <SelectValue placeholder="Select an order" />
              </SelectTrigger>
              <SelectContent>
                {orders.map((order) => (
                  <SelectItem key={order.id} value={String(order.id)}>
                    {order.trackingNumber} - {order.status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Chat</CardTitle>
            <CardDescription>
              {selectedOrderId
                ? `Order #${selectedOrder?.trackingNumber ?? selectedOrderId}`
                : "Select an order to start chatting"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!selectedOrderId ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageSquare className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="text-lg font-medium">No order selected</p>
                <p className="text-sm text-muted-foreground">Select an order from the list to start chatting</p>
              </div>
            ) : (
              <div className="space-y-4">
                <ScrollArea className="h-96 rounded-lg border p-4">
                  {messages.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground">
                      No messages yet. Start the conversation!
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((msg) => {
                        const isMine = String(msg.sender_id) === String(user?.id);
                        return (
                          <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                            <div
                              className={`max-w-xs rounded-lg px-4 py-2 ${
                                isMine ? "bg-primary text-primary-foreground" : "bg-muted"
                              }`}
                            >
                              <p className="text-xs font-medium opacity-70">
                                {msg.sender_role === "admin" ? "Admin" : msg.sender_name}
                              </p>
                              <p className="text-sm">{msg.message}</p>
                              <p className="mt-1 text-xs opacity-60">{new Date(msg.created_at).toLocaleTimeString()}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </ScrollArea>

                <div className="flex gap-2">
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                  />
                  <Button onClick={handleSendMessage} disabled={isLoading || !newMessage.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

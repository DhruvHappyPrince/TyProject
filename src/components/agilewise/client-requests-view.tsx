
'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
    Check, 
    X, 
    User as UserIcon, 
    Clock, 
    CheckCircle2, 
    XCircle, 
    PlusCircle, 
    Lock,
    Loader2,
    Trash2
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import type { ClientRequest, User, UserRole } from '@/lib/types';
import { cn, getInitials } from '@/lib/utils';
import { users } from '@/lib/data';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

const statusStyles = {
  Pending: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
  Approved: 'bg-green-500/20 text-green-500 border-green-500/30',
  Rejected: 'bg-red-500/20 text-red-500 border-red-500/30',
};

const statusIcons = {
  Pending: <Clock className="w-3 h-3 mr-1" />,
  Approved: <CheckCircle2 className="w-3 h-3 mr-1" />,
  Rejected: <XCircle className="w-3 h-3 mr-1" />,
};

export function ClientRequestsView({ requests, projectRole }: { requests: ClientRequest[], projectRole: UserRole | null }) {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const [requestList, setRequestList] = useState(requests);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [newRequestDescription, setNewRequestDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canManage = projectRole === 'Manager' || projectRole === 'Scrum Master';
  const isClient = projectRole === 'Client';

  const handleStatusChange = (requestId: string, newStatus: 'Approved' | 'Rejected') => {
    setRequestList(currentRequests => 
      currentRequests.map(r => r.id === requestId ? {...r, status: newStatus} : r)
    );
    toast({
        title: `Request ${newStatus}`,
        description: `The request has been updated to ${newStatus.toLowerCase()}.`
    });
  };

  const handleDeleteRequest = (requestId: string) => {
    setRequestList(current => current.filter(r => r.id !== requestId));
    toast({
      title: "Request Deleted",
      description: "Your feature request has been permanently removed."
    });
  };

  const handleSubmitRequest = () => {
    if (!newRequestDescription.trim()) return;
    
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
        const newReq: ClientRequest = {
            id: `req-${Date.now()}`,
            projectId: requests[0]?.projectId || 'unknown',
            description: newRequestDescription,
            status: 'Pending',
            requestedBy: currentUser?.id || 'unknown',
            date: new Date().toISOString()
        };
        
        setRequestList(prev => [newReq, ...prev]);
        setNewRequestDescription('');
        setIsSubmitOpen(false);
        setIsSubmitting(false);
        toast({
            title: "Request Submitted",
            description: "Your feature request has been sent to the project managers."
        });
    }, 800);
  };

  const getUserById = (userId: string): User | undefined => {
    return users.find(u => u.id === userId);
  };

  const submitButtonTrigger = (
    <div className="flex justify-end mb-4">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <span>
                        <Button 
                            disabled={!isClient} 
                            onClick={() => setIsSubmitOpen(true)}
                            className="gap-2"
                        >
                            {!isClient && <Lock className="w-4 h-4" />}
                            <PlusCircle className="w-4 h-4" />
                            Submit Feature Request
                        </Button>
                    </span>
                </TooltipTrigger>
                {!isClient && (
                    <TooltipContent side="left">
                        <p>You have not been assigned the Client role to perform this action.</p>
                    </TooltipContent>
                )}
            </Tooltip>
        </TooltipProvider>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="p-4 rounded-xl border bg-card/50">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Awaiting Review</p>
              <p className="text-3xl font-extrabold text-yellow-500">{requestList.filter(r => r.status === 'Pending').length}</p>
            </div>
            <div className="p-4 rounded-xl border bg-card/50">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Total History</p>
              <p className="text-3xl font-extrabold text-primary">{requestList.length}</p>
            </div>
          </div>
          {submitButtonTrigger}
      </div>

      <Dialog open={isSubmitOpen} onOpenChange={setIsSubmitOpen}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>New Client Request</DialogTitle>
                  <DialogDescription>
                      Describe the new feature or change you would like to request for this project.
                  </DialogDescription>
              </DialogHeader>
              <div className="py-4 space-y-4">
                  <div className="space-y-2">
                      <Label htmlFor="req-desc">Request Details</Label>
                      <Textarea 
                        id="req-desc" 
                        placeholder="e.g. We need a way to export project reports to CSV..."
                        value={newRequestDescription}
                        onChange={(e) => setNewRequestDescription(e.target.value)}
                        rows={4}
                      />
                  </div>
              </div>
              <DialogFooter>
                  <Button variant="outline" onClick={() => setIsSubmitOpen(false)}>Cancel</Button>
                  <Button onClick={handleSubmitRequest} disabled={isSubmitting || !newRequestDescription.trim()}>
                      {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      Send Request
                  </Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-muted/30">
          <h3 className="font-bold text-sm">Request Timeline & Log</h3>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/10">
              <TableHead className="w-[180px]">Requester</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[120px]">Status</TableHead>
              <TableHead className="w-[120px]">Date</TableHead>
              <TableHead className="w-[180px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requestList.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground italic">
                        No requests found in history.
                    </TableCell>
                </TableRow>
            ) : (
                requestList.map((request) => {
                const requester = getUserById(request.requestedBy);
                const isMyRequest = request.requestedBy === currentUser?.id;
                
                return (
                    <TableRow key={request.id} className="group hover:bg-muted/5 transition-colors">
                    <TableCell>
                        <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 border">
                            {requester?.avatarUrl && (
                            <AvatarImage src={requester.avatarUrl} alt={requester.name} />
                            )}
                            <AvatarFallback>{requester ? getInitials(requester.name) : '?'}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold leading-none">{requester?.name || 'Unknown'}</span>
                            <span className="text-[10px] text-muted-foreground mt-1">{requester?.role}</span>
                        </div>
                        </div>
                    </TableCell>
                    <TableCell className="font-medium text-foreground/90">
                        {request.description}
                    </TableCell>
                    <TableCell>
                        <Badge variant="outline" className={cn("text-[10px] py-0 px-2 h-5 font-bold flex items-center w-fit", statusStyles[request.status])}>
                        {statusIcons[request.status]}
                        {request.status}
                        </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-medium">
                        {format(new Date(request.date), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                        <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                            {/* Managers/Scrum Masters approve/reject, but NOT their own requests */}
                            {canManage && request.status === 'Pending' && !isMyRequest && (
                                <>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="h-7 px-2 text-[10px] hover:bg-green-500 hover:text-white"
                                        onClick={() => handleStatusChange(request.id, 'Approved')}
                                    >
                                        <Check className="w-3 h-3 mr-1" /> Approve
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="h-7 px-2 text-[10px] hover:bg-red-500 hover:text-white"
                                        onClick={() => handleStatusChange(request.id, 'Rejected')}
                                    >
                                        <X className="w-3 h-3 mr-1" /> Reject
                                    </Button>
                                </>
                            )}

                            {/* Requesters (specifically Clients) can delete their own requests */}
                            {isClient && isMyRequest && (
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-7 w-7 text-destructive hover:bg-destructive/10"
                                                onClick={() => handleDeleteRequest(request.id)}
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Delete your request</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            )}

                            {/* Visual marker for logged entries that don't have active actions */}
                            {(!canManage || (canManage && isMyRequest) || (canManage && request.status !== 'Pending')) && !isMyRequest && (
                                <span className="text-[10px] text-muted-foreground italic font-medium">Log Entry #{request.id.split('-')[1] || request.id.slice(-4)}</span>
                            )}
                        </div>
                    </TableCell>
                    </TableRow>
                );
                })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

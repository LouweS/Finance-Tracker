"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";

interface FloatingActionButtonProps {
  onAddIncome: () => void;
  onAddExpense: () => void;
}

export function FloatingActionButton({
  onAddIncome,
  onAddExpense,
}: FloatingActionButtonProps) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 20 }}
      className="fixed bottom-20 right-4 lg:bottom-8 lg:right-8 z-50"
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-shadow"
            aria-label="Add transaction"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top" className="mb-2">
          <DropdownMenuItem onClick={onAddIncome} className="cursor-pointer">
            <span className="text-success mr-2">+</span> Add Income
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onAddExpense} className="cursor-pointer">
            <span className="text-destructive mr-2">-</span> Add Expense
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </motion.div>
  );
}

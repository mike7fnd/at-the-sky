"use client";

import type { Message } from "@/lib/types";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type PointOfInterestProps = {
  point: Message;
};

export function PointOfInterest({ point }: PointOfInterestProps) {
  return (
    <TooltipProvider delayDuration={100}>
      <Popover>
        <Tooltip>
          <PopoverTrigger asChild>
            <TooltipTrigger asChild>
              <button
                aria-label={`Point of interest: ${point.content}`}
                className="absolute rounded-full cursor-pointer transition-all duration-300 ease-out hover:scale-125 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-primary"
                style={{
                  left: `${point.xPosition}%`,
                  top: `${point.yPosition}%`,
                  width: `${point.size}px`,
                  height: `${point.size}px`,
                  backgroundColor: point.color,
                  transform: 'translate(-50%, -50%)',
                  boxShadow: `0 0 ${point.size / 2}px ${point.color}, 0 0 ${point.size}px ${point.color}66`,
                }}
              />
            </TooltipTrigger>
          </PopoverTrigger>
          <TooltipContent>
            <p className="font-bold">{point.content}</p>
            <p className="text-muted-foreground">To: {point.dedication}</p>
          </TooltipContent>
        </Tooltip>
      </Popover>
    </TooltipProvider>
  );
}

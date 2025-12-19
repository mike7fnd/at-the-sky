"use client";

import { useState, useRef, useCallback, useMemo } from 'react';
import { ZoomIn, ZoomOut, RefreshCcw, MessageSquarePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { PointOfInterest } from './celestial/point-of-interest';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import type { Message } from '@/lib/types';
import { MessageForm } from './celestial/message-form';

export default function CelestialCanvas() {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isMessageFormOpen, setMessageFormOpen] = useState(false);
  const panStart = useRef({ x: 0, y: 0 });
  const universeRef = useRef<HTMLDivElement>(null);
  
  const firestore = useFirestore();
  const messagesColl = useMemoFirebase(() => firestore ? collection(firestore, 'messages') : null, [firestore]);
  const messagesQuery = useMemoFirebase(() => messagesColl ? query(messagesColl) : null, [messagesColl]);
  const { data: messages } = useCollection<Message>(messagesQuery);
  
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    setIsPanning(true);
    panStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  }, [offset.x, offset.y]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    e.preventDefault();
    const newX = e.clientX - panStart.current.x;
    const newY = e.clientY - panStart.current.y;
    setOffset({ x: newX, y: newY });
  }, [isPanning]);
  
  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);
  
  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    const zoomFactor = 0.1;
    const newZoom = e.deltaY < 0 ? zoom + zoomFactor : zoom - zoomFactor;
    setZoom(Math.max(0.2, Math.min(newZoom, 5)));
  }, [zoom]);
  
  const handleReset = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const handleZoomIn = () => setZoom(z => Math.min(z + 0.2, 5));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.2, 0.2));
  
  return (
    <>
      <div 
        className="relative w-screen h-screen overflow-hidden cursor-grab focus:outline-none bg-background"
        ref={universeRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        tabIndex={-1}
      >
        <div 
          className={cn("w-full h-full origin-center transition-transform duration-300 ease-out", { 'cursor-grabbing': isPanning })}
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          }}
        >
          {messages?.map(point => (
            <PointOfInterest key={point.id} point={point} />
          ))}
        </div>
        
        <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-card/80 backdrop-blur-sm p-2 rounded-[30px] shadow-lg border-2 border-border">
          <Button variant="outline" size="icon" onClick={handleZoomOut} aria-label="Zoom Out">
            <ZoomOut />
          </Button>
          <span className="w-12 text-center font-mono text-card-foreground">{(zoom * 100).toFixed(0)}%</span>
          <Button variant="outline" size="icon" onClick={handleZoomIn} aria-label="Zoom In">
            <ZoomIn />
          </Button>
          <Button variant="outline" size="icon" onClick={handleReset} aria-label="Reset View">
            <RefreshCcw />
          </Button>
          <Button variant="outline" size="icon" onClick={() => setMessageFormOpen(true)} aria-label="Add Message">
            <MessageSquarePlus />
          </Button>
        </div>

      </div>
      <MessageForm open={isMessageFormOpen} onOpenChange={setMessageFormOpen} />
    </>
  );
}

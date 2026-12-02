import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, Play, Pause, Plus, Trash2, Volume2, X } from 'lucide-react';
import {
  evaluateCircuit,
  getInputPortCount,
  hasOutputPort,
} from '../engine/logicEngine';
import { CircuitNode, NodeType, Wire } from '../types/logic';
import GateSymbolSvg from './GateSymbolSvg';

export interface PaletteItem {
  type: NodeType;
  label: string;
  description: string;
}

interface CircuitCanvasProps {
  nodes: CircuitNode[];
  wires: Wire[];
  onChange: (nodes: CircuitNode[], wires: Wire[]) => void;
  paletteItems: PaletteItem[];
  clockRunning?: boolean;
  onToggleClock?: () => void;
  heightClass?: string;
  emptyHint?: string;
}

interface NodeDimensions {
  width: number;
  height: number;
  in0Y: number;
  in1Y: number;
  outY: number;
}

function getNodeDims(type: NodeType): NodeDimensions {
  if (type === 'INPUT' || type === 'CLOCK' || type === 'OUTPUT' || type === 'BUZZER') {
    return { width: 140, height: 68, in0Y: 34, in1Y: 34, outY: 34 };
  }
  if (type === 'NOT') {
    return { width: 118, height: 68, in0Y: 34, in1Y: 34, outY: 34 };
  }
  return { width: 126, height: 82, in0Y: 22, in1Y: 60, outY: 41 };
}

function getPortCoords(
  node: CircuitNode,
  port: 'in0' | 'in1' | 'out'
): { x: number; y: number } {
  const dims = getNodeDims(node.type);
  if (port === 'out') {
    return { x: node.x + dims.width, y: node.y + dims.outY };
  }
  if (port === 'in1') {
    return { x: node.x, y: node.y + dims.in1Y };
  }
  return { x: node.x, y: node.y + dims.in0Y };
}

function makeBezierPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(48, Math.abs(x2 - x1) * 0.5);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

export default function CircuitCanvas({
  nodes,
  wires,
  onChange,
  paletteItems,
  clockRunning = false,
  onToggleClock,
  heightClass = 'h-[500px]',
  emptyHint = 'Drag gates onto the board, then connect pins from left to right.',
}: CircuitCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);

  const [draggingNode, setDraggingNode] = useState<{
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const [wireDraft, setWireDraft] = useState<{
    fromNodeId: string;
    startX: number;
    startY: number;
    currX: number;
    currY: number;
    isClickMode: boolean;
    pointerDownPos: { x: number; y: number };
  } | null>(null);

  const [hoveredWireId, setHoveredWireId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const evalResult = useMemo(() => evaluateCircuit(nodes, wires), [nodes, wires]);

  const getRelativePoint = useCallback((clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }, []);

  const addNodeAt = useCallback(
    (type: NodeType, rawX?: number, rawY?: number) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      const canvasW = rect?.width ?? 720;
      const canvasH = rect?.height ?? 480;
      const dims = getNodeDims(type);

      const nonLockedCount = nodes.filter((n) => !n.locked).length;
      const defaultX = Math.min(
        canvasW - dims.width - 24,
        210 + ((nonLockedCount * 36) % 240)
      );
      const defaultY = Math.min(
        canvasH - dims.height - 24,
        75 + ((nonLockedCount * 42) % 240)
      );

      const x = Math.max(
        16,
        Math.min(canvasW - dims.width - 16, rawX !== undefined ? rawX - dims.width / 2 : defaultX)
      );
      const y = Math.max(
        16,
        Math.min(canvasH - dims.height - 16, rawY !== undefined ? rawY - dims.height / 2 : defaultY)
      );

      const labelMap: Record<NodeType, string> = {
        INPUT: `Switch ${nodes.filter((n) => n.type === 'INPUT').length + 1}`,
        CLOCK: 'Pulse',
        OUTPUT: `Bulb ${nodes.filter((n) => n.type === 'OUTPUT').length + 1}`,
        BUZZER: 'Buzzer',
        AND: 'AND',
        OR: 'OR',
        NOT: 'NOT',
        NAND: 'NAND',
        NOR: 'NOR',
        XOR: 'XOR',
      };

      const newNode: CircuitNode = {
        id: `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        x: Math.round(x),
        y: Math.round(y),
        label: labelMap[type],
        value: 0,
      };

      onChange([...nodes, newNode], wires);
      setSelectedNodeId(newNode.id);
    },
    [nodes, wires, onChange]
  );

  const deleteNode = useCallback(
    (nodeId: string) => {
      const target = nodes.find((n) => n.id === nodeId);
      if (!target || target.locked) return;
      onChange(
        nodes.filter((n) => n.id !== nodeId),
        wires.filter((w) => w.fromNodeId !== nodeId && w.toNodeId !== nodeId)
      );
      if (selectedNodeId === nodeId) setSelectedNodeId(null);
    },
    [nodes, wires, onChange, selectedNodeId]
  );

  const connectWire = useCallback(
    (fromNodeId: string, toNodeId: string, toPort: 'in0' | 'in1') => {
      if (fromNodeId === toNodeId) return;
      // Each input port accepts 1 incoming wire; replace any existing wire on that port
      const filtered = wires.filter(
        (w) => !(w.toNodeId === toNodeId && w.toPort === toPort)
      );
      const newWire: Wire = {
        id: `wire-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fromNodeId,
        fromPort: 'out',
        toNodeId,
        toPort,
      };
      onChange(nodes, [...filtered, newWire]);
    },
    [nodes, wires, onChange]
  );

  const removeWire = useCallback(
    (wireId: string) => {
      onChange(
        nodes,
        wires.filter((w) => w.id !== wireId)
      );
    },
    [nodes, wires, onChange]
  );

  const toggleSwitchNode = useCallback(
    (nodeId: string) => {
      onChange(
        nodes.map((n) =>
          n.id === nodeId ? { ...n, value: n.value === 1 ? 0 : 1 } : n
        ),
        wires
      );
    },
    [nodes, wires, onChange]
  );

  // Keyboard delete for selected non-locked node
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        selectedNodeId &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        deleteNode(selectedNodeId);
      } else if (e.key === 'Escape') {
        setWireDraft(null);
        setSelectedNodeId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, deleteNode]);

  // Global pointer tracking for smooth node dragging and wire drawing
  useEffect(() => {
    if (!draggingNode && !wireDraft) return;

    const handlePointerMove = (e: PointerEvent) => {
      const pt = getRelativePoint(e.clientX, e.clientY);

      if (draggingNode) {
        const rect = canvasRef.current?.getBoundingClientRect();
        const node = nodes.find((n) => n.id === draggingNode.id);
        if (!node || !rect) return;
        const dims = getNodeDims(node.type);
        const nx = Math.max(
          8,
          Math.min(rect.width - dims.width - 8, pt.x - draggingNode.offsetX)
        );
        const ny = Math.max(
          8,
          Math.min(rect.height - dims.height - 8, pt.y - draggingNode.offsetY)
        );
        onChange(
          nodes.map((n) =>
            n.id === draggingNode.id
              ? { ...n, x: Math.round(nx), y: Math.round(ny) }
              : n
          ),
          wires
        );
      }

      if (wireDraft) {
        setWireDraft((prev) =>
          prev ? { ...prev, currX: pt.x, currY: pt.y } : null
        );
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (draggingNode) {
        setDraggingNode(null);
      }

      if (wireDraft) {
        const pt = getRelativePoint(e.clientX, e.clientY);
        const movedDist = Math.hypot(
          e.clientX - wireDraft.pointerDownPos.x,
          e.clientY - wireDraft.pointerDownPos.y
        );

        // Check if released over an input port
        let matchedTarget: { nodeId: string; port: 'in0' | 'in1' } | null = null;
        for (const node of nodes) {
          if (node.id === wireDraft.fromNodeId) continue;
          const count = getInputPortCount(node.type);
          const ports: ('in0' | 'in1')[] =
            count === 2 ? ['in0', 'in1'] : count === 1 ? ['in0'] : [];
          for (const port of ports) {
            const coords = getPortCoords(node, port);
            if (Math.hypot(pt.x - coords.x, pt.y - coords.y) <= 22) {
              matchedTarget = { nodeId: node.id, port };
              break;
            }
          }
          if (matchedTarget) break;
        }

        if (matchedTarget) {
          connectWire(wireDraft.fromNodeId, matchedTarget.nodeId, matchedTarget.port);
          setWireDraft(null);
        } else if (movedDist < 6 && !wireDraft.isClickMode) {
          // Enter click-to-connect mode so trackpad/touch users can click destination port next
          setWireDraft((prev) => (prev ? { ...prev, isClickMode: true } : null));
        } else {
          setWireDraft(null);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [draggingNode, wireDraft, nodes, wires, onChange, getRelativePoint, connectWire]);

  const handlePaletteDragStart = (
    e: React.DragEvent<HTMLButtonElement>,
    type: NodeType
  ) => {
    e.dataTransfer.setData('application/logicgate-type', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleCanvasDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const type = e.dataTransfer.getData('application/logicgate-type') as NodeType;
    if (!type) return;
    const pt = getRelativePoint(e.clientX, e.clientY);
    addNodeAt(type, pt.x, pt.y);
  };

  const hasClockNode = nodes.some((n) => n.type === 'CLOCK');

  return (
    <div className="flex flex-col lg:flex-row gap-4">
      {/* Component Palette */}
      <aside className="lg:w-48 shrink-0 bg-white border border-slate-200 rounded-xl p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-500">
            Components
          </span>
          <span className="text-[11px] text-slate-400">Drag or tap</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-2">
          {paletteItems.map((item) => (
            <button
              key={item.type}
              type="button"
              draggable
              onDragStart={(e) => handlePaletteDragStart(e, item.type)}
              onClick={() => addNodeAt(item.type)}
              title={item.description}
              className="group flex items-center justify-between gap-2 px-3 py-2.5 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 rounded-lg text-left transition-colors cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {item.type === 'INPUT' || item.type === 'CLOCK' ? (
                  <span className="w-7 h-5 rounded bg-slate-200 text-slate-800 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {item.type === 'CLOCK' ? 'CLK' : '0/1'}
                  </span>
                ) : item.type === 'OUTPUT' ? (
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                ) : item.type === 'BUZZER' ? (
                  <Volume2 className="w-4 h-4 text-sky-600 shrink-0" />
                ) : (
                  <GateSymbolSvg type={item.type} className="w-8 h-5 shrink-0" />
                )}
                <span className="text-xs font-semibold text-slate-800 truncate">
                  {item.label}
                </span>
              </div>
              <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 shrink-0" />
            </button>
          ))}
        </div>

        {hasClockNode && onToggleClock && (
          <button
            type="button"
            onClick={onToggleClock}
            className={`mt-1 w-full px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
              clockRunning
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {clockRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause Pulse</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Run Pulse</span>
              </>
            )}
          </button>
        )}

        <p className="mt-auto pt-2 text-[11px] leading-snug text-slate-500 hidden lg:block">
          Connect any right pin to a left pin. Click a wire to delete it.
        </p>
      </aside>

      {/* Interactive Board */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        {evalResult.hasCycle && (
          <div
            role="alert"
            className="px-4 py-2.5 bg-amber-50 border border-amber-300 rounded-lg text-xs font-medium text-amber-900 flex items-center justify-between gap-3"
          >
            <span>
              Loop detected: a wire loops backwards into an earlier gate. Click a looping wire to remove it.
            </span>
          </div>
        )}

        <div
          ref={canvasRef}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleCanvasDrop}
          onPointerDown={(e) => {
            if (e.target === canvasRef.current) {
              setSelectedNodeId(null);
              if (wireDraft?.isClickMode) setWireDraft(null);
            }
          }}
          className={`relative w-full ${heightClass} workbench-grid rounded-xl border transition-colors overflow-hidden select-none touch-none ${
            isDragOver ? 'border-sky-500 ring-2 ring-sky-200' : 'border-slate-200'
          }`}
        >
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-6 text-center">
              <p className="text-sm text-slate-500 max-w-sm">{emptyHint}</p>
            </div>
          )}

          {/* SVG Wire Layer */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {wires.map((wire) => {
              const fromNode = nodes.find((n) => n.id === wire.fromNodeId);
              const toNode = nodes.find((n) => n.id === wire.toNodeId);
              if (!fromNode || !toNode) return null;

              const p1 = getPortCoords(fromNode, 'out');
              const p2 = getPortCoords(toNode, wire.toPort);
              const d = makeBezierPath(p1.x, p1.y, p2.x, p2.y);
              const isHigh = evalResult.wireValues[wire.id] === 1;
              const isHovered = hoveredWireId === wire.id;

              return (
                <g key={wire.id}>
                  {/* Wide invisible hit target for easy click-to-delete */}
                  <path
                    d={d}
                    stroke="transparent"
                    strokeWidth="16"
                    fill="none"
                    className="pointer-events-auto cursor-pointer"
                    onMouseEnter={() => setHoveredWireId(wire.id)}
                    onMouseLeave={() => setHoveredWireId(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeWire(wire.id);
                    }}
                  />
                  {/* Base wire */}
                  <path
                    d={d}
                    stroke={
                      isHovered
                        ? '#dc2626'
                        : isHigh
                          ? '#059669'
                          : '#94a3b8'
                    }
                    strokeWidth={isHovered ? 4 : isHigh ? 3.5 : 2.5}
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Animated signal flow overlay when wire carries 1 */}
                  {isHigh && !isHovered && (
                    <path
                      d={d}
                      stroke="#a7f3d0"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      fill="none"
                      className="wire-signal-active"
                    />
                  )}
                </g>
              );
            })}

            {/* Live wire drawing preview */}
            {wireDraft && (
              <path
                d={makeBezierPath(
                  wireDraft.startX,
                  wireDraft.startY,
                  wireDraft.currX,
                  wireDraft.currY
                )}
                stroke="#0284c7"
                strokeWidth="3"
                strokeDasharray="6 4"
                fill="none"
              />
            )}
          </svg>

          {/* Circuit Nodes */}
          {nodes.map((node) => {
            const dims = getNodeDims(node.type);
            const val = evalResult.nodeValues[node.id] ?? 0;
            const isHigh = val === 1;
            const isSelected = selectedNodeId === node.id;
            const isCycleNode = evalResult.cycleNodeIds.includes(node.id);
            const inCount = getInputPortCount(node.type);
            const hasOut = hasOutputPort(node.type);

            const incomingIn0 = wires.some(
              (w) => w.toNodeId === node.id && w.toPort === 'in0'
            );
            const incomingIn1 = wires.some(
              (w) => w.toNodeId === node.id && w.toPort === 'in1'
            );

            return (
              <div
                key={node.id}
                style={{
                  left: node.x,
                  top: node.y,
                  width: dims.width,
                  height: dims.height,
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelectedNodeId(node.id);
                  const pt = getRelativePoint(e.clientX, e.clientY);
                  setDraggingNode({
                    id: node.id,
                    offsetX: pt.x - node.x,
                    offsetY: pt.y - node.y,
                  });
                }}
                className={`absolute rounded-xl bg-white border transition-shadow cursor-grab active:cursor-grabbing flex flex-col items-center justify-center ${
                  isCycleNode
                    ? 'border-amber-500 ring-2 ring-amber-200'
                    : isSelected
                      ? 'border-sky-500 ring-2 ring-sky-200 shadow-sm'
                      : isHigh
                        ? 'border-emerald-400 shadow-sm'
                        : 'border-slate-300 shadow-xs'
                }`}
              >
                {/* Delete button on non-locked nodes when hovered or selected */}
                {!node.locked && (
                  <button
                    type="button"
                    aria-label={`Remove ${node.label}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNode(node.id);
                    }}
                    className={`absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-white border border-slate-300 text-slate-500 hover:text-red-600 hover:border-red-300 flex items-center justify-center shadow-xs transition-opacity cursor-pointer ${
                      isSelected ? 'opacity-100' : 'opacity-0 hover:opacity-100 focus:opacity-100'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Node body */}
                {node.type === 'INPUT' || node.type === 'CLOCK' ? (
                  <div className="px-2.5 w-full flex flex-col items-center gap-1">
                    <span className="text-[11px] font-semibold text-slate-700 truncate max-w-full">
                      {node.label}
                    </span>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSwitchNode(node.id);
                      }}
                      className={`w-full py-1 px-2 rounded-md font-mono text-xs font-bold tabular-nums transition-colors cursor-pointer border ${
                        isHigh
                          ? 'bg-emerald-600 border-emerald-700 text-white'
                          : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {isHigh ? '1 · ON' : '0 · OFF'}
                    </button>
                  </div>
                ) : node.type === 'OUTPUT' || node.type === 'BUZZER' ? (
                  <div className="px-2.5 w-full flex items-center justify-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                        isHigh
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-700'
                          : 'bg-slate-100 border-slate-300 text-slate-400'
                      }`}
                    >
                      {node.type === 'BUZZER' ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <Lightbulb className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex flex-col">
                      <span className="text-[11px] font-semibold text-slate-700 truncate">
                        {node.label}
                      </span>
                      <span
                        className={`font-mono text-xs font-bold tabular-nums ${
                          isHigh ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {isHigh ? '1 · ON' : '0 · OFF'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center pointer-events-none">
                    <GateSymbolSvg
                      type={node.type}
                      active={isHigh}
                      className="w-20 h-12"
                    />
                    <span className="text-[10px] font-mono font-bold text-slate-600 -mt-1">
                      {node.type} · {val}
                    </span>
                  </div>
                )}

                {/* Input port in0 */}
                {inCount >= 1 && (
                  <button
                    type="button"
                    aria-label={`${node.label} input A`}
                    title={
                      wireDraft
                        ? 'Drop or click to connect here'
                        : incomingIn0
                          ? 'Click to disconnect wire'
                          : 'Input pin'
                    }
                    style={{ top: dims.in0Y, left: 0 }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      if (wireDraft && wireDraft.fromNodeId !== node.id) {
                        connectWire(wireDraft.fromNodeId, node.id, 'in0');
                        setWireDraft(null);
                      } else if (incomingIn0) {
                        const existing = wires.find(
                          (w) => w.toNodeId === node.id && w.toPort === 'in0'
                        );
                        if (existing) removeWire(existing.id);
                      }
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full cursor-crosshair focus-visible:outline-2 focus-visible:outline-sky-600`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border-2 transition-transform ${
                        wireDraft && wireDraft.fromNodeId !== node.id
                          ? 'scale-125 border-sky-600 bg-sky-100'
                          : evalResult.portValues[node.id]?.in0 === 1
                            ? 'border-emerald-600 bg-emerald-500'
                            : incomingIn0
                              ? 'border-slate-600 bg-slate-200'
                              : 'border-slate-400 bg-white hover:border-sky-600'
                      }`}
                    />
                  </button>
                )}

                {/* Input port in1 */}
                {inCount === 2 && (
                  <button
                    type="button"
                    aria-label={`${node.label} input B`}
                    title={
                      wireDraft
                        ? 'Drop or click to connect here'
                        : incomingIn1
                          ? 'Click to disconnect wire'
                          : 'Input pin B'
                    }
                    style={{ top: dims.in1Y, left: 0 }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      if (wireDraft && wireDraft.fromNodeId !== node.id) {
                        connectWire(wireDraft.fromNodeId, node.id, 'in1');
                        setWireDraft(null);
                      } else if (incomingIn1) {
                        const existing = wires.find(
                          (w) => w.toNodeId === node.id && w.toPort === 'in1'
                        );
                        if (existing) removeWire(existing.id);
                      }
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full cursor-crosshair focus-visible:outline-2 focus-visible:outline-sky-600"
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border-2 transition-transform ${
                        wireDraft && wireDraft.fromNodeId !== node.id
                          ? 'scale-125 border-sky-600 bg-sky-100'
                          : evalResult.portValues[node.id]?.in1 === 1
                            ? 'border-emerald-600 bg-emerald-500'
                            : incomingIn1
                              ? 'border-slate-600 bg-slate-200'
                              : 'border-slate-400 bg-white hover:border-sky-600'
                      }`}
                    />
                  </button>
                )}

                {/* Output port out */}
                {hasOut && (
                  <button
                    type="button"
                    aria-label={`${node.label} output`}
                    title="Drag or click to draw a wire"
                    style={{ top: dims.outY, left: dims.width }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const coords = getPortCoords(node, 'out');
                      const pt = getRelativePoint(e.clientX, e.clientY);
                      setWireDraft({
                        fromNodeId: node.id,
                        startX: coords.x,
                        startY: coords.y,
                        currX: pt.x,
                        currY: pt.y,
                        isClickMode: false,
                        pointerDownPos: { x: e.clientX, y: e.clientY },
                      });
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full cursor-crosshair focus-visible:outline-2 focus-visible:outline-sky-600"
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border-2 transition-transform ${
                        wireDraft?.fromNodeId === node.id
                          ? 'scale-125 border-sky-600 bg-sky-500'
                          : isHigh
                            ? 'border-emerald-600 bg-emerald-500'
                            : 'border-slate-500 bg-white hover:border-sky-600'
                      }`}
                    />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Helpful bottom bar below board */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
          <span>
            {wireDraft?.isClickMode
              ? 'Now tap any left-side input pin to finish connecting the wire (or tap empty space to cancel).'
              : 'Tip: Drag from a right output pin to a left input pin. Click a wire to remove it.'}
          </span>
          {selectedNodeId && !nodes.find((n) => n.id === selectedNodeId)?.locked && (
            <button
              type="button"
              onClick={() => deleteNode(selectedNodeId)}
              className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 font-medium cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete selected</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

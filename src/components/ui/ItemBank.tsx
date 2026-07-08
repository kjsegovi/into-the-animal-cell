import { useRef, useCallback, useEffect } from 'react'
import { useGameStore } from '@/systems/store'
import { molecules } from '@/data/molecules'
import './ui.css'

/**
 * Item Bank — bottom-left draggable molecule icons.
 * - Circular icons for each collected molecule
 * - Click to see info tooltip
 * - Drag from bank onto 3D scene targets to use
 * - 3D molecules dragged here get collected into the bank
 */
export function ItemBank() {
  const inventory = useGameStore((s) => s.inventory)
  const dragging = useGameStore((s) => s.dragging)
  const addToInventory = useGameStore((s) => s.addToInventory)
  const endDrag = useGameStore((s) => s.endDrag)
  const bankRef = useRef<HTMLDivElement>(null)

  // Handle drops FROM the scene onto the bank
  const handleBankDrop = useCallback(() => {
    if (dragging && dragging.source === 'scene') {
      addToInventory(dragging.moleculeType)
      endDrag()
    }
  }, [dragging, addToInventory, endDrag])

  // Check if drag ended over the bank
  useEffect(() => {
    const handlePointerUp = (e: PointerEvent) => {
      const d = useGameStore.getState().dragging
      if (!d) return
      if (d.source === 'scene' && bankRef.current) {
        const rect = bankRef.current.getBoundingClientRect()
        if (e.clientX >= rect.left && e.clientX <= rect.right &&
            e.clientY >= rect.top && e.clientY <= rect.bottom) {
          handleBankDrop()
          return
        }
      }
    }
    window.addEventListener('pointerup', handlePointerUp)
    return () => window.removeEventListener('pointerup', handlePointerUp)
  }, [handleBankDrop])

  // Highlight when a scene molecule is being dragged nearby
  const isDropTarget = dragging?.source === 'scene'

  return (
    <div
      ref={bankRef}
      className={`item-bank-tray ${isDropTarget ? 'drop-target' : ''}`}
    >
      {inventory.length === 0 && !isDropTarget && (
        <div className="item-bank-empty">
          Drag molecules here
        </div>
      )}

      {inventory.map((item) => (
        <BankIcon key={item.moleculeType} item={item} />
      ))}

      {/* Drop zone hint when dragging from scene */}
      {isDropTarget && inventory.length === 0 && (
        <div className="item-bank-drop-hint">
          Drop here to collect
        </div>
      )}
    </div>
  )
}

function BankIcon({ item }: { item: { moleculeType: string; count: number } }) {
  const mol = molecules.find((m) => m.type === item.moleculeType)
  const startDrag = useGameStore((s) => s.startDrag)
  const updateDrag = useGameStore((s) => s.updateDrag)
  const endDrag = useGameStore((s) => s.endDrag)
  const selectedMolecule = useGameStore((s) => s.selectedMolecule)
  const setSelectedMolecule = useGameStore((s) => s.setSelectedMolecule)
  const isDraggingThis = useGameStore((s) => s.dragging?.moleculeType === item.moleculeType && s.dragging?.source === 'bank')

  const iconRef = useRef<HTMLDivElement>(null)
  const dragStartPos = useRef<{ x: number; y: number } | null>(null)
  const wasDragged = useRef(false)

  if (!mol) return null

  const isSelected = selectedMolecule === item.moleculeType

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    dragStartPos.current = { x: e.clientX, y: e.clientY }
    wasDragged.current = false
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStartPos.current) return
    const dx = e.clientX - dragStartPos.current.x
    const dy = e.clientY - dragStartPos.current.y
    // Start drag after 5px movement
    if (!wasDragged.current && Math.sqrt(dx * dx + dy * dy) > 5) {
      wasDragged.current = true
      startDrag(item.moleculeType as any, 'bank', e.clientX, e.clientY)
    }
    if (wasDragged.current) {
      updateDrag(e.clientX, e.clientY)
    }
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!wasDragged.current) {
      // It was a click, not a drag — toggle info
      if (isSelected) {
        setSelectedMolecule(null)
      } else {
        setSelectedMolecule(item.moleculeType as any)
      }
    } else {
      endDrag()
    }
    dragStartPos.current = null
    wasDragged.current = false
  }

  return (
    <div className="bank-icon-wrapper">
      <div
        ref={iconRef}
        className={`bank-icon ${isSelected ? 'selected' : ''} ${isDraggingThis ? 'dragging' : ''}`}
        style={{
          backgroundColor: mol.color,
          boxShadow: isSelected
            ? `0 0 12px ${mol.color}, 0 0 24px ${mol.color}40`
            : `0 0 6px ${mol.color}60`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        title={mol.label}
      >
        <span className="bank-icon-count">{item.count}</span>
      </div>

      {/* Tooltip on select */}
      {isSelected && (
        <div className="bank-icon-tooltip">
          <strong>{mol.label}</strong>
          <p>{mol.description}</p>
        </div>
      )}
    </div>
  )
}

/**
 * Floating drag ghost — rendered at the App level so it can follow the cursor anywhere.
 */
export function DragGhost() {
  const dragging = useGameStore((s) => s.dragging)
  if (!dragging) return null

  const mol = molecules.find((m) => m.type === dragging.moleculeType)
  if (!mol) return null

  return (
    <div
      className="drag-ghost"
      style={{
        left: dragging.x,
        top: dragging.y,
        backgroundColor: mol.color,
        boxShadow: `0 0 20px ${mol.color}, 0 0 40px ${mol.color}60`,
      }}
    />
  )
}

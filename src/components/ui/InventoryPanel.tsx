import { useGameStore } from '@/systems/store'
import { molecules } from '@/data/molecules'
import './ui.css'

/**
 * Inventory Panel — ported from Unity's InventoryUI + InventoryPanel
 * Shows collected molecules
 */
export function InventoryPanel() {
  const inventory = useGameStore((s) => s.inventory)
  const selectedMolecule = useGameStore((s) => s.selectedMolecule)
  const setSelectedMolecule = useGameStore((s) => s.setSelectedMolecule)

  if (inventory.length === 0) return null

  return (
    <div className="inventory-panel">
      <div className="inventory-title">Inventory</div>
      <div className="inventory-items">
        {inventory.map((item) => {
          const mol = molecules.find((m) => m.type === item.moleculeType)
          if (!mol) return null
          const isSelected = selectedMolecule === item.moleculeType

          return (
            <button
              key={item.moleculeType}
              className={`inventory-item ${isSelected ? 'selected' : ''}`}
              onClick={() =>
                setSelectedMolecule(isSelected ? null : item.moleculeType)
              }
              style={{
                borderColor: isSelected ? mol.color : 'transparent',
                boxShadow: isSelected ? `0 0 15px ${mol.color}40` : 'none',
              }}
            >
              <div
                className="inventory-item-icon"
                style={{ backgroundColor: mol.color }}
              />
              <div className="inventory-item-info">
                <span className="inventory-item-name">{mol.label}</span>
                <span className="inventory-item-count">x{item.count}</span>
              </div>
            </button>
          )
        })}
      </div>

      {selectedMolecule && (
        <div className="inventory-hint">
          Click on a target in the scene to use this molecule
        </div>
      )}
    </div>
  )
}

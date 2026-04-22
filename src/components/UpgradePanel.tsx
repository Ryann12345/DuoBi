import React from 'react';
import { Upgrade, UpgradeId } from '../types/game';
import { getUpgradeRarityColor, getUpgradeRarityName } from '../utils/gameUtils';
import '../styles/UpgradePanel.css';

interface UpgradePanelProps {
  upgrades: Upgrade[];
  onSelect: (upgrade: Upgrade) => void;
  appliedUpgradeIds: UpgradeId[];
}

const UpgradePanel: React.FC<UpgradePanelProps> = ({
  upgrades,
  onSelect,
  appliedUpgradeIds,
}) => {
  const getUpgradeLevel = (upgrade: Upgrade): number => {
    const count = appliedUpgradeIds.filter((id) => id === upgrade.id).length;
    return count + 1;
  };

  return (
    <div className="upgrade-panel">
      <div className="upgrade-panel__overlay">
        <div className="upgrade-panel__container">
          <h2 className="upgrade-panel__title">
            <span className="upgrade-panel__title-icon">⬆️</span>
            选择强化
            <span className="upgrade-panel__title-icon">⬆️</span>
          </h2>
          
          <p className="upgrade-panel__subtitle">
            选择一项强化来增强你的能力
          </p>
          
          <div className="upgrade-panel__options">
            {upgrades.map((upgrade, index) => {
              const colors = getUpgradeRarityColor(upgrade.rarity);
              const level = getUpgradeLevel(upgrade);
              const hasPreviousLevel = level > 1;
              
              return (
                <button
                  key={`${upgrade.id}-${index}`}
                  className="upgrade-panel__option"
                  style={{
                    borderColor: colors.border,
                    background: colors.bg,
                  }}
                  onClick={() => onSelect(upgrade)}
                >
                  <div
                    className="upgrade-panel__rarity-badge"
                    style={{
                      backgroundColor: colors.border,
                    }}
                  >
                    {getUpgradeRarityName(upgrade.rarity)}
                    {hasPreviousLevel && ` Lv.${level}`}
                  </div>
                  
                  <div className="upgrade-panel__icon">{upgrade.icon}</div>
                  
                  <div
                    className="upgrade-panel__name"
                    style={{ color: colors.text }}
                  >
                    {upgrade.name}
                  </div>
                  
                  <div className="upgrade-panel__description">
                    {upgrade.description}
                  </div>
                  
                  <div className="upgrade-panel__hover-glow" style={{ boxShadow: `0 0 30px ${colors.border}40` }} />
                </button>
              );
            })}
          </div>
          
          <div className="upgrade-panel__hint">
            点击任意卡片选择强化
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpgradePanel;

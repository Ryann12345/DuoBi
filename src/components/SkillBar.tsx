import React from 'react';
import { SkillType, SkillState } from '../types/game';
import '../styles/SkillBar.css';

interface SkillBarProps {
  skills: Record<SkillType, SkillState>;
  onSkillUse?: (skillType: SkillType) => void;
}

const SkillBar: React.FC<SkillBarProps> = ({ skills, onSkillUse }) => {
  const skillOrder: SkillType[] = ['dash', 'shield', 'slow'];

  const getCooldownPercent = (skill: SkillState): number => {
    if (skill.currentCooldown <= 0) return 100;
    return Math.max(0, 100 - (skill.currentCooldown / skill.maxCooldown) * 100);
  };

  const isReady = (skill: SkillState): boolean => {
    return skill.currentCooldown <= 0 && !skill.isActive;
  };

  return (
    <div className="skill-bar">
      {skillOrder.map((skillType) => {
        const skill = skills[skillType];
        const cooldownPercent = getCooldownPercent(skill);
        const ready = isReady(skill);

        return (
          <div
            key={skillType}
            className={`skill-bar__item ${ready ? 'skill-bar__item--ready' : ''} ${skill.isActive ? 'skill-bar__item--active' : ''}`}
            onClick={() => ready && onSkillUse?.(skillType)}
          >
            <div className="skill-bar__icon">{skill.icon}</div>
            
            <div className="skill-bar__cooldown-overlay" style={{ height: `${100 - cooldownPercent}%` }} />
            
            <div className="skill-bar__key">{skill.key}</div>
            
            {skill.isActive && (
              <div className="skill-bar__active-indicator">
                <div className="skill-bar__active-glow" />
              </div>
            )}
            
            {skill.currentCooldown > 0 && (
              <div className="skill-bar__cooldown-text">
                {Math.ceil(skill.currentCooldown / 1000)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default SkillBar;

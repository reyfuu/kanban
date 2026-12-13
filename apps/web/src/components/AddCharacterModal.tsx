import { useState } from 'react';
import type { GameType, PriorityLevel, UserCard } from '../types/kanban';
import { CHARACTERS_DATABASE } from '../data/characters';
import { formatSubStatsSummary, getCharacterBuildGuide, getPrimaryF2PWeapon } from '../data/buildGuides';
import { ArtifactSetIcon, WeaponIcon } from './GearIcons';
import { Avatar, Dialog, Icon } from './ui';

export function AddCharacterModal({ stages, initialStage, onClose, onAddCard }: { stages: { id: string; label: string }[]; initialStage?: string; onClose: () => void; onAddCard: (card: UserCard) => boolean }) {
  const [error, setError] = useState('');
  const [game, setGame] = useState<GameType | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('');
  const [stage, setStage] = useState(initialStage ?? stages[0]?.id ?? 'BACKLOG');
  const [priority, setPriority] = useState<PriorityLevel>('MEDIUM');
  const [applyF2P, setApplyF2P] = useState(true);
  const characters = CHARACTERS_DATABASE.filter(character => (game === 'ALL' || character.game === game) && character.name.toLowerCase().includes(search.toLowerCase()));
  const character = characters.find(item => item.id === selected);
  const guide = character ? getCharacterBuildGuide(character) : undefined;
  const f2pWeapon = guide ? getPrimaryF2PWeapon(guide) : undefined;
  const f2pTeam = guide?.teams.find(team => team.tier === 'F2P') ?? guide?.teams[0];

  function add() {
    if (!character) return;
    const genshin = character.game === 'GENSHIN_IMPACT';
    const saved = onAddCard({
      id: crypto.randomUUID(), characterId: character.id, game: character.game, stage, priority,
      tags: [], currentLevel: 1, targetLevel: genshin ? 90 : 60, currentAscension: 0, targetAscension: genshin ? 6 : 5,
      talents: { skill1Current: 1, skill1Target: 1, skill2Current: 1, skill2Target: genshin ? 9 : 10, skill3Current: 1, skill3Target: genshin ? 10 : 12, ...(genshin ? {} : { coreSkillCurrent: 'A', coreSkillTarget: 'F' }) },
      equipment: { name: applyF2P && f2pWeapon ? f2pWeapon.name : '', currentLevel: 1, targetLevel: genshin ? 90 : 60, refinement: 1 },
      gearTarget: { setName: applyF2P && guide ? guide.gearSet : '', subStatsGoal: applyF2P && guide ? formatSubStatsSummary(guide) : '', completed: false }, notes: '', updatedAt: Date.now(),
    });
    if (saved) onClose();
    else setError('Kartu belum tersimpan. Periksa ruang dan izin penyimpanan browser.');
  }
  return <Dialog title="Tambah karakter" onClose={onClose}>
    <form onSubmit={event => { event.preventDefault(); add(); }}>
      <div className="dialog-body">{error && <p role="alert" className="message error">{error}</p>}<p className="muted">Pilih satu karakter untuk rencana berikutnya.</p>
        <div className="picker-toolbar"><label className="search-field"><Icon name="search" /><span className="sr-only">Cari karakter</span><input autoFocus value={search} onChange={event => setSearch(event.target.value)} placeholder="Cari karakter..." /></label><label><span className="sr-only">Filter game</span><select value={game} onChange={event => { setGame(event.target.value as GameType | 'ALL'); setSelected(''); }}><option value="ALL">Semua game</option><option value="GENSHIN_IMPACT">Genshin Impact</option><option value="ZENLESS_ZONE_ZERO">Zenless Zone Zero</option></select></label></div>
        <div className="character-picker" role="group" aria-label="Pilih karakter">{characters.map(item => <button type="button" key={item.id} className={`picker-item ${selected === item.id ? 'selected' : ''}`} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}><Avatar name={item.name} src={item.avatarUrl} /><span><strong>{item.name}</strong><small>{item.element} / {item.game === 'GENSHIN_IMPACT' ? 'Genshin' : 'ZZZ'}</small></span>{selected === item.id && <Icon name="check" size={16} />}</button>)}</div>
        {!characters.length && <p className="empty-inline">Karakter tidak ditemukan. Coba nama lain.</p>}
        {guide && f2pWeapon && character && <div className="picker-preview">
          <div className="picker-preview-head"><span className="guide-badge tier-f2p">Rekomendasi F2P</span><strong>{guide.role}</strong></div>
          <div className="picker-preview-row"><WeaponIcon name={f2pWeapon.name} game={character.game} weaponType={character.weaponOrSpecialty} rarity={f2pWeapon.rarity} /><span><span className="muted">{character.game === 'GENSHIN_IMPACT' ? 'Senjata:' : 'W-Engine:'}</span> <strong>{f2pWeapon.name}</strong> <span className="muted">({f2pWeapon.source})</span></span></div>
          <div className="picker-preview-row"><ArtifactSetIcon setName={guide.gearSet} game={character.game} maxIcons={1} /><span><span className="muted">Build:</span> {guide.gearSet}</span></div>
          {f2pTeam && <p><span className="muted">Tim F2P:</span> {f2pTeam.members.join(' · ')}</p>}
          <label className="checkbox-row"><input type="checkbox" checked={applyF2P} onChange={event => setApplyF2P(event.target.checked)} />Isi otomatis target senjata &amp; gear dengan rekomendasi F2P</label>
        </div>}
        <details className="optional-fields"><summary>Atur tahap dan prioritas</summary><div className="form-grid"><label>Tahap awal<select value={stage} onChange={event => setStage(event.target.value)}>{stages.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label><label>Prioritas<select value={priority} onChange={event => setPriority(event.target.value as PriorityLevel)}><option value="HIGH">Tinggi</option><option value="MEDIUM">Sedang</option><option value="LOW">Rendah</option></select></label></div></details>
      </div><div className="dialog-footer"><button type="button" className="button secondary" onClick={onClose}>Batal</button><button className="button primary" disabled={!character}>Tambah ke papan</button></div>
    </form>
  </Dialog>;
}

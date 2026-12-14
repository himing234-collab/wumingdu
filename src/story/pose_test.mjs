/**
 * Run with node pose_test.mjs. Uses the live Three.js rig without WebGL.
 * The floor checks sample the fitted tip, knee pivots and a toe on each boot
 * in model space. They do not assert that every garment vertex clears ground.
 */
import assert from 'node:assert/strict';
import { Quaternion, Vector3 } from 'three';
import { fighter } from './cast-silk.js';
import { schools } from './styles.js';

const groups = {
  legs: ['u0', 'u1', 'v0', 'v1'],
  leftArm: ['a0', 'j0'],
  rightArm: ['a1', 'j1'],
  trunk: ['body', 'head'],
  blade: ['sword'],
};
const joints = Object.values(groups).flat();
const peak = Object.fromEntries(joints.map(name => [name, 0]));
const minimum = { tip: Infinity, knee: Infinity, toe: Infinity };
const angles = Object.fromEntries(joints.map(name => [name, new Quaternion()]));
const current = new Quaternion();
const point = new Vector3();
const forms = new Set();
let samples600 = 0, samples240 = 0, contacts = 0, endpoints = 0, poseError = 0;

function groundProbe(rig, label) {
  const { nodes: n, tip } = rig;
  const blade = point.set(tip, 0, 0).applyMatrix4(n.sword.matrixWorld).y;
  const knee = Math.min(n.v0.matrixWorld.elements[13], n.v1.matrixWorld.elements[13]);
  const toe = Math.min(
    point.set(.228, .004, 0).applyMatrix4(n.f0.matrixWorld).y,
    point.set(.228, .004, 0).applyMatrix4(n.f1.matrixWorld).y,
  );
  if (!(blade >= .058 && knee >= .135 && toe >= 0)) {
    assert.fail(`${label} floor check failed: tip=${blade}, knee=${knee}, toe=${toe}`);
  }
  minimum.tip = Math.min(minimum.tip, blade);
  minimum.knee = Math.min(minimum.knee, knee);
  minimum.toe = Math.min(minimum.toe, toe);
}

// Compare the palette consumed by the shader rather than quaternion signs.
// Run only after sampling, as this returns the rig to its neutral stance.
function distanceFromReady(actor, time, speed) {
  const palette = actor.children[0].material.uniforms.inkBones.value;
  const previous = palette.slice();
  actor.userData.pose(time, speed);
  let error = 0;
  for (let i = 0; i < palette.length; i++) {
    error = Math.max(error, Math.abs(previous[i] - palette[i]));
  }
  return error;
}

assert.equal(schools.length, 10);
for (const [index, { moves }] of schools.entries()) {
  assert.equal(moves.length, 5);
  const actor = fighter('relic' + index);
  const rig = actor.userData;
  assert.ok(Number.isFinite(rig.tip) && rig.tip > 0);
  for (const [stage, move] of moves.entries()) {
    assert.equal(move.ix, index);
    assert.equal(move.stage, stage);
    assert.ok(Number.isInteger(move.ticks) && move.ticks > 0);
    assert.equal(move.duration, move.ticks / 120);
    assert.ok(move.contact > 0 && move.contact < 1);
    forms.add(move.form);

    // The game updates at 120 Hz. Five samples per tick expose sub-frame
    // flips, especially near straight knees and the two-handed poses.
    delete rig.gait;
    for (const speed of [0, 1]) {
      const steps = move.ticks * 5;
      for (let i = 0; i <= steps; i++) {
        const phase = i / steps, time = phase * move.duration;
        const label = `${move.form} t=${time} speed=${speed}`;
        rig.pose(time, speed, move.action, phase, move);
        groundProbe(rig, label);
        for (const id of joints) {
          rig.nodes[id].getWorldQuaternion(current);
          if (i > 0) {
            const angle = current.angleTo(angles[id]);
            // Generous headroom above authored fast strikes. A pole flip
            // produces a much larger jump within 1/600th of a second.
            const limit = groups.legs.includes(id) ? .15 : .27;
            if (!(angle <= limit)) assert.fail(`${label} ${id} jumped ${angle} rad`);
            peak[id] = Math.max(peak[id], angle);
          }
          angles[id].copy(current);
        }
        if (i === 0 || i === steps) {
          const error = distanceFromReady(actor, time, speed);
          assert.ok(error < 1e-5, `${label} failed to meet guard, error=${error}`);
          poseError = Math.max(poseError, error);
          endpoints++;
        }
        samples600++;
      }
    }

    // Vary both gait and the breathing clock. This exercises the phase
    // supplied by the simulation as well as the fallback above.
    for (const speed of [0, .5, 1]) for (const offset of [0, 1.5, 3, 4.5, 6]) {
      const sample = phase => {
        const time = offset + phase * move.duration;
        rig.gait = 1.2 * offset + time * 11.5;
        rig.pose(time, speed, move.action, phase, move);
        groundProbe(rig, `${move.form} t=${time} speed=${speed} offset=${offset}`);
        return time;
      };
      for (let i = 0; i <= 2 * move.ticks; i++) {
        sample(i / (2 * move.ticks));
        samples240++;
      }
      // Contact may fall between grid samples. A rig that silently plays
      // idle for every action would otherwise pass all continuity checks.
      const time = sample(move.contact);
      assert.ok(distanceFromReady(actor, time, speed) > .05, move.form + ' has no contact pose');
      contacts++;
    }
  }
}
assert.equal(forms.size, 50);
assert.equal(endpoints, 200);
assert.equal(contacts, 750);
console.log(JSON.stringify({
  forms: forms.size, samples600, samples240, contacts, endpoints,
  maxEndpointError: poseError, minModelHeight: minimum, peakRadiansPer600th: peak,
}, null, 2));

"""A single-frame portrait still of the town's boy, rendered with the bounce engine.

The boy is the user's own avatar (assets/avatars_classic/ben): real R6 mesh + body
texture + hair accessory from their asset bundle, face from the generated face pack.
Pose: friendly wave, happy face, standing on the park path.
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "core"))
import anim  # noqa: E402


def build():
    S = anim.Scene("boy_still", duration=1.0, set_name="park")

    a = S.actor("boy", avatar="ben", x=0.0, y=0.0, yaw=0.0)
    a.face(0.0, "happy")
    # wave with the right arm, weight easy on the legs, head a touch tilted
    a.move(0.0, 0.05, {
        "rarm.raise": 135,
        "rarm.swing": 6,
        "rarm.twist": 0,
        "larm.swing": 2,
        "larm.raise": 2,
        "torso.pitch": -3,
        "torso.roll": 0,
        "head.tilt": 7,
        "head.nod": -5,
        "lleg.swing": 2,
        "rleg.swing": -2,
    })
    a.hold(0.6)

    S.cam = anim.Camera(tx=0.0, ty=0.3, tz=3.0, dist=13.0, az=10, el=6, roll=0, fov=39)
    return S
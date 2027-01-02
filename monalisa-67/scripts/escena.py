"""Escena: render, luces, mundo y camara."""
import scripts.motor as M
from scripts.motor import *
C=None
def reset(w=720,h=1280,samples=6):
    global C
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.preferences.addon_enable(module='cycles');M._m.clear();M._sp.clear();M._h.clear()
    s=bpy.context.scene;r=s.render;r.engine='CYCLES';r.resolution_x,r.resolution_y=w,h;c=s.cycles;c.samples=samples;c.use_adaptive_sampling=False;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_prefilter='FAST'
    try:c.denoising_quality='BALANCED'
    except Exception:pass
    c.use_light_tree=False;c.max_bounces=3;c.diffuse_bounces=1;c.glossy_bounces=2;c.transmission_bounces=2;c.transparent_max_bounces=4;c.sample_clamp_indirect=3;c.caustics_reflective=c.caustics_refractive=False;r.use_persistent_data=True
    s.view_settings.view_transform='AgX';s.view_settings.exposure=.45
    try:s.view_settings.look='AgX - Punchy'
    except Exception as e:print(e)
    r.image_settings.file_format='JPEG';r.image_settings.quality=95;r.use_motion_blur=False
    d=bpy.data.cameras.new('c');C=link(bpy.data.objects.new('c',d));s.camera=C;return s
def cam(p,t,f=50,roll=0,dof=0):
    d=Vector(t)-Vector(p);q=d.to_track_quat('-Z','Y');C.rotation_mode='QUATERNION';C.rotation_quaternion=q@Euler((0,0,D(roll))).to_quaternion();C.location=p;C.data.lens=f;C.data.sensor_width=36;C.data.sensor_fit='HORIZONTAL'
    C.data.dof.use_dof=dof>0
    if dof:C.data.dof.focus_distance=d.length;C.data.dof.aperture_fstop=dof
def area(p,t,e,size,c='#ffffff'):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=size;h=c.lstrip('#');l.color=[int(h[i:i+2],16)/255 for i in(0,2,4)];o=link(bpy.data.objects.new('a',l));o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();return o
def luces(f,key=900,fill=180,rim=900,kc='#ffe2bd',fc='#9fc4ff',rc='#fff0d8'):
    f=Vector(f);return [area(f+Vector((-4,-5,4.5)),f,key,2.6,kc),area(f+Vector((5,-5,1)),f,fill,5,fc),area(f+Vector((3.5,4,4)),f,rim,2,rc)]
def mundo(top,bot,k=.8):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree;b=n.nodes['Background'];b.inputs[1].default_value=k
    t=n.nodes.new('ShaderNodeTexCoord');s=n.nodes.new('ShaderNodeSeparateXYZ');r=n.nodes.new('ShaderNodeValToRGB');m=n.nodes.new('ShaderNodeMapRange');m.inputs[1].default_value=-.15;m.inputs[2].default_value=.6
    n.links.new(t.outputs['Generated'],s.inputs[0]);n.links.new(s.outputs[2],m.inputs[0]);n.links.new(m.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],b.inputs[0])
    L=lambda h:[((int(h[i:i+2],16)/255)+.055)**2.4/1.055**2.4 for i in(1,3,5)]+[1]
    r.color_ramp.elements[0].color=L(bot);r.color_ramp.elements[1].color=L(top);return w
def render(path):bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True)

from pathlib import Path
import subprocess
root=Path(__file__).resolve().parents[1]
work=root/'build'
work.mkdir(exist_ok=True)
(root/'outputs').mkdir(exist_ok=True)
shots=[('gemini_generated_video_7306d719.mp4',4,'Christmas doesn’t make itself.'),('gemini_generated_video_b949b67b.mp4',4,'Make presents.'),('gemini_generated_video_f67f2a2c.mp4',4,'Find the bottleneck.'),('gemini_generated_video_217deccd.mp4',3,'Keep Christmas moving.'),('gemini_generated_video_d9223880.mp4',4,'Santa needs a workshop manager.'),('workshop_establishing_shot.mp4',4,'')]
import os
font=os.environ.get('TRAILER_FONT') or subprocess.check_output(['fc-match','-f','%{file}','DejaVuSans:style=Bold'],text=True).strip()
if not Path(font).is_file(): raise SystemExit('Set TRAILER_FONT to a bold TrueType font file')
for i,(name,duration,caption) in enumerate(shots):
    filters=['scale=1280:720:force_original_aspect_ratio=increase','crop=1280:720','setsar=1','fps=24']
    if caption:
        p=work/f'caption{i}.txt';p.write_text(caption)
        filters += ['drawbox=x=0:y=0:w=iw:h=112:color=0x1F2A44@0.88:t=fill',f'drawtext=fontfile={font}:textfile={p}:fontsize=38:fontcolor=0xFFF4E2:x=(w-tw)/2:y=36']
    else:
        filters+=['drawbox=x=0:y=0:w=iw:h=ih:color=0x1F2A44@0.72:t=fill']
        for j,(txt,size,y,color) in enumerate([('SANTA’S WORKSHOP',64,230,'0xF5B841'),('Play Christmas Day',40,330,'0xFFF4E2'),('The Twelve dAIys of Christmas',28,410,'0xFFF4E2'),('AI-generated concept trailer',20,650,'0xFFF4E2')]):
            p=work/f'title{j}.txt';p.write_text(txt)
            filters.append(f'drawtext=fontfile={font}:textfile={p}:fontsize={size}:fontcolor={color}:x=(w-tw)/2:y={y}')
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(root/'media'/name),'-t',str(duration),'-vf',','.join(filters),'-an','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p',str(work/f'shot{i}.mp4')],check=True)
(work/'concat.txt').write_text(''.join(f"file '{work}/shot{i}.mp4'\n" for i in range(6)))
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(work/'concat.txt'),'-c','copy','-movflags','+faststart',str(work/'first-cut.mp4')],check=True)
print('Rendered 23-second first cut')

# Extract the original ticking track. Preserve the rhythm across repeat boundaries.
subprocess.run(['ffmpeg','-v','error','-y','-i',str(root/'media/gemini_generated_video_7306d719.mp4'),'-vn','-ac','1','-ar','48000',str(work/'ticks.wav')],check=True)
import numpy as np
from scipy.io import wavfile
r,x=wavfile.read(work/'ticks.wav'); x=x.astype(float)
start=round(1.29*r); period=round(3.2725*r); overlap=round(.012*r)
segment=x[start:start+period+overlap]
y=np.zeros(23*r+len(segment))
for pos in range(0,23*r,period):
    z=segment.copy()
    z[:overlap]*=np.linspace(0,1,overlap)
    z[-overlap:]*=np.linspace(1,0,overlap)
    y[pos:pos+len(z)]+=z
y=y[:23*r]
y[:round(.15*r)]*=np.linspace(0,1,round(.15*r))
y[-round(1.5*r):]*=np.linspace(1,0,round(1.5*r))
wavfile.write(work/'ticks-continuous.wav',r,np.clip(y,-32768,32767).astype(np.int16))
subprocess.run(['ffmpeg','-v','error','-y','-i',str(work/'first-cut.mp4'),'-i',str(work/'ticks-continuous.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-t','23','-movflags','+faststart',str(root/'outputs/day-09-santas-workshop-trailer.mp4')],check=True)
print('Trailer complete: outputs/day-09-santas-workshop-trailer.mp4')

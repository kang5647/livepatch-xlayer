#!/usr/bin/env python3
"""Edit actual browser screen captures into an explicitly labeled walkthrough.
Usage: python3 tools/render-walkthrough.py /absolute/media/directory
All generated media stay outside this repository. Requires Pillow + ffmpeg.
"""
import sys,pathlib,json,hashlib,subprocess,textwrap
from PIL import Image,ImageDraw,ImageFont
root=pathlib.Path(sys.argv[1]).resolve();repo=pathlib.Path(__file__).resolve().parents[1]
if root==repo or repo in root.parents:raise SystemExit('Media must remain outside the Git checkout')
frames=root/'render';frames.mkdir(parents=True,exist_ok=True)
font='/System/Library/Fonts/Supplemental/Arial.ttf';bold='/System/Library/Fonts/Supplemental/Arial Bold.ttf'
def f(n,b=False):return ImageFont.truetype(bold if b else font,n)
W,H=1440,1080;navy='#101a34';blue='#2845ef';white='#ffffff'
shots=[
 (None,16,'Livepatch | X Layer + TapeOut','Update existing onchain files together, only while their source still matches.','A production DeWEB publisher reports mixed native releases during separate file transactions.\nLivepatch targets that existing maintenance job. No token incentive or offchain receipt.'),
 ('06-final-native-proposal.jpg',16,'Try the behavior before publishing','Current and proposed applications are isolated side by side.','This is our original synthetic fixture on a LOCAL X Layer fork.\nA real browser-assistant tool staged three coupled file replacements.'),
 ('07-final-stale-rejected.jpg',14,'Reject a stale release','A separate native file edit invalidated the reviewed patch.','The actual conditional transaction reverted. None of the patch files changed.\nThe complete bounded file state is checked, including untouched dependencies.'),
 ('08-final-retained-conflict.jpg',14,'Keep the draft and resolve the conflict','Original, current and proposed bytes remain available.','Refresh invalidates approval. A merged proposal requires a new review.\nThe assistant cannot approve a candidate or publish through its tools.'),
 ('09-final-applied.jpg',14,'Apply and read back exact bytes','A newly reviewed conditional update succeeded on the native fork.','All reviewed writes ran in one transaction under current NFT-owner authority.\nReceipt confirmation and current byte agreement are checked separately.'),
 ('10-final-undo.jpg',12,'Undo with a new conditional patch','The original bytes were restored after another explicit review.','Undo uses current preconditions. Export and helper revocation are available.\nAn unknown mainnet transaction outcome locks resending until receipt reconciliation.'),
 (None,20,'Native mechanics, bounded claims','16 unit/lifecycle checks. 19 native-fork checks.','A verified six-file published app fits the 256 KiB source scope.\nSmall coupled changes and inverse cost about four million gas on the local fork.\nNo mainnet Livepatch deployment, customers, revenue or AI advantage claimed.'),
 (None,18,'For existing TapeOut maintainers','Portable editor and dedicated helper; current owners stay in control.','Start with free developer tooling. Paid team checks and support remain a hypothesis.\nAt most 8 existing text files; original and replacement changed bytes each <= 8 KiB.\nThe upgradeable registry is trusted. Atomic bytes do not prove app correctness.')]
manifest=[]
for i,(shot,duration,title,subtitle,caption) in enumerate(shots):
 im=Image.new('RGB',(W,H),white);d=ImageDraw.Draw(im)
 d.rectangle((0,0,W,120),fill=navy);d.text((42,26),title,font=f(37,True),fill=white)
 d.text((42,84),'EDITED SCREEN-CAPTURE WALKTHROUGH | LOCAL FORK WRITES ONLY',font=f(17),fill='#bfcaff')
 if shot:
  source=root/'screenshots'/shot;raw=Image.open(source).convert('RGB');raw.thumbnail((W-60,720));im.paste(raw,((W-raw.width)//2,138));manifest.append({'source':shot,'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'duration':duration})
 else:
  y=200
  for line in textwrap.wrap(subtitle,54):d.text((62,y),line,font=f(42,True),fill=navy);y+=56
  d.rectangle((62,y+45,180,y+53),fill=blue)
  if i==0:d.text((62,510),'Existing X Layer SiteRegistry + NFT authority',font=f(28),fill=blue)
 d.rectangle((0,860,W,H),fill='#eef1fa');d.text((42,882),subtitle,font=f(25,True),fill=navy)
 y=930
 for para in caption.split('\n'):
  for line in textwrap.wrap(para,104):d.text((42,y),line,font=f(22),fill=navy);y+=31
 output=frames/f'{i:02d}.png';im.save(output)
 concat_line="file '"+str(output).replace("'","'\\''")+"'\n"+'duration '+str(duration)+'\n'
 with (frames/'concat.txt').open('a' if i else 'w')as fp:fp.write(concat_line)
with (frames/'concat.txt').open('a')as fp:fp.write("file '"+str(output)+"'\n")
video=root/'livepatch-walkthrough.mp4'
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(frames/'concat.txt'),'-vf','fps=24,format=yuv420p','-t',str(sum(s[1]for s in shots)),'-c:v','libx264','-preset','medium','-crf','20','-movflags','+faststart',str(video)],check=True)
(root/'walkthrough-provenance.json').write_text(json.dumps({'format':'Edited still-screen-capture walkthrough, captions, no generated UI or invented transactions','seconds':sum(s[1]for s in shots),'shots':manifest,'videoSha256':hashlib.sha256(video.read_bytes()).hexdigest()},indent=2))
print(video)

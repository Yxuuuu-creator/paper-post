from pathlib import Path
# Run with fonttools and brotli installed only when regenerating the web font subsets.
from fontTools import subset
from fontTools.ttLib import TTFont
output = Path('assets/font')
output.mkdir(exist_ok=True)
text = ''.join(bytes((a,b)).decode('gb2312','ignore') for a in range(176,216) for b in range(161,255))
text += '，。；！？：“”‘’、【】（）…—《》·～「」♡♥☆★❀·麋鹿囍嘟哇咔吖呐呀啵喵喔吱耶嘿糖甜冰淇淋雪橘柿莓樱桃礼物灯笼麋鹿烛喵喵圣诞叮铛贺卡拆遇见你岁岁熠熠生辉挚友浪漫邮局贺卡'
for name in ['MaShan','LXGWWenKai','LongCang']:
    font = TTFont('assets/'+name+'.ttf')
    sub = subset.Subsetter()
    sub.populate(text=text, unicodes=list(range(32,127)))
    sub.subset(font)
    font.flavor='woff2'
    font.save(output/(name+'.woff2'))

# A compact face for short, fixed strings in the viewer.
font = TTFont('assets/MaShan.ttf')
sub = subset.Subsetter()
sub.populate(text='特别的你新年快乐', unicodes=list(range(32,127)))
sub.subset(font)
font.flavor='woff2'
font.save(output/'short.woff2')

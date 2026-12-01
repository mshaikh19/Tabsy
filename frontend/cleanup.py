import re
p='src/pages/friends/AddFriend.jsx'
lines=open(p).read().splitlines()
out=[]
for l in lines:
    if ('<rect fill=' in l or '<circle fill=' in l or '</svg>' in l
        or 'absolute w-10 h-10 rounded-xl bg-primary-container' in l
        or 'payments' in l and 'material-symbols-outlined' in l):
        continue
    out.append(l)
open(p,'w').write('\n'.join(out))
print('done')

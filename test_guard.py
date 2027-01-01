import unittest
from guard import css,Document,iter_files
from tempfile import TemporaryDirectory
from pathlib import Path

def html(s):
    d=Document()
    d.feed(s)
    d.close()
    return [i[1] for i in d.issues]

class Rules(unittest.TestCase):
    def test_ar(self): self.assertEqual(html('<html lang=ar-SD>'),['RTL001'])
    def test_correct(self): self.assertFalse(html('<html lang=ar dir=rtl>'))
    def test_style(self): self.assertEqual(html('<style>a{left:0}</style>'),['RTL101'])
    def test_inline(self): self.assertEqual(html('<p style="text-align:right">'),['RTL102'])
    def test_ignore(self): self.assertFalse(list(css('/*a{right:0}*/ b{content:";left:2px";margin-inline-start:2px}')))
    def test_line(self): self.assertEqual(list(css('a{\npadding-left:4px}'))[0][0],2)
    def test_english(self): self.assertFalse(html('<html lang=en>'))

    def test_prune_generated_directories(self):
        with TemporaryDirectory() as root:
            root=Path(root)
            (root/'main.html').write_text('<html>')
            for name in ('node_modules','.next','coverage','dist','.git'):
                (root/name).mkdir()
                (root/name/'private.html').write_text('<html>')
            self.assertEqual(list(iter_files(root)),[root/'main.html'])
    def test_no_link_following(self):
        with TemporaryDirectory() as root, TemporaryDirectory() as outside:
            root=Path(root)
            target=Path(outside)/'example.html'
            target.write_text('<html>')
            (root/'linked.html').symlink_to(target)
            (root/'linked-folder').symlink_to(outside, target_is_directory=True)
            self.assertEqual(list(iter_files(root)),[])
            self.assertEqual(list(iter_files(root/'linked.html')),[])

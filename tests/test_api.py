import server, unittest,json
from unittest.mock import patch
class Adapters(unittest.TestCase):
    def test_reviews(self):
        reviews=[{'review':'Сюжет!','voted_up':True},{'review':'bad controls','voted_up':False}]
        with patch('server.fetch',return_value={'response':{'reviews':reviews}}):
            self.assertEqual(server.steam('12'),dict(id='12',up=1,size=2,story=1))
            with self.assertRaises(ValueError):server.steam('../')
    def test_llm(self):
        choices=[dict(title='Встреча',body='На мосту')]*3
        response={'choices':[{'message':{'content':json.dumps(dict(choices=choices))}}]}
        with patch('server.fetch',return_value=response):
            self.assertEqual(server.generate({'story':[]}),choices)

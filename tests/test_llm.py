import unittest, llm, json
from unittest.mock import patch
from pathlib import Path
from urllib.error import HTTPError
class TestLLM(unittest.TestCase):
    def tearDown(self):
        llm.sessions.clear()

    def test_providers(self):
        for provider,(_,model) in llm.PROVIDERS.items():
            mock_ids={'data':[{'id':model or 'qwen3.5:4b'}]}
            with patch('llm.send',return_value=mock_ids) as api:
                data=llm.activate(dict(provider=provider,key='test-token-123'))
                self.assertNotIn('test-token-123',str(data))
                sid=data['session']
                self.assertTrue(all(call.args[0].get_method()=='GET' for call in api.call_args_list))
                if provider=='ollama':self.assertFalse(api.call_args.args[0].has_header('Authorization'))
                llm.stop(sid)
                with self.assertRaises(llm.Issue):llm.lookup(sid)
    def test_no_leak(self):
        with patch('llm.send',side_effect=HTTPError('url',401,'secret-text-foo',None,None)):
            with self.assertRaises(llm.Issue) as fault:llm.activate(dict(provider='openai',key='test-token-123'))
            self.assertNotIn('secret-text',str(fault.exception))
            self.assertFalse(llm.sessions)
    def test_expiry(self):
        with patch('llm.send',return_value={'data':[{'id':'gpt-4.1-mini'}]}):
            s=llm.activate(dict(provider='openai',key='test-token-123'))['session']
        with patch('llm.monotonic',return_value=llm.monotonic()+1801),self.assertRaises(llm.Issue):
            llm.lookup(s)
    def test_prompt(self):
        c=llm.Connection('openai','gpt-4.1-mini','https://example.org','not-a-key')
        graph=json.loads(Path('examples/winter.json').read_text())
        with patch('llm.send',return_value={'choices':[{'message':{'content':'{"nodes":[],"edges":[]}'}}]}) as api:
            llm.evaluate(c,graph)
            user=json.loads(api.call_args.args[0].data)['messages'][1]['content']
            for word in ('"score"','"reason"','"review"','not-a-key'):self.assertNotIn(word,user)
            self.assertIn('Велена',user)

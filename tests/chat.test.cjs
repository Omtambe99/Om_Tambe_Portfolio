const test = require('node:test')
const assert = require('node:assert/strict')
const handler = require('../api/chat')
const {retrieve, localAnswer} = require('../js/resume')
process.env.GEMINI_API_KEY = 'mock-only'

async function query(question) {
  const req = {method:'POST', headers:{'content-type':'application/json'}, socket:{remoteAddress:'localhost'},body:{question}}
  const res = {statusCode:200,setHeader(){},end(data){this.data=JSON.parse(data)}}
  await handler(req,res)
  return res
}

test('retrieves relevant passages and limits unrelated queries',()=>{
  assert.equal(retrieve('What is his CGPA?')[0].title,'Education')
  assert.equal(retrieve('What did Om do at Zatpat?')[0].title,'Zatpat Food')
  assert.equal(retrieve('What is his salary?').length,0)
  assert.match(localAnswer(retrieve('projects')).answer,/shared carts/)
})

test('sends selected context to Gemini and returns grounded response', async t=>{
  const call=t.mock.method(global,'fetch',async()=>Response.json({
    candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({answer:'Om has a CGPA of 8.0/10.',citations:[1]})}]}}]
  }))
  const {data}=await query('What is his CGPA?')
  assert.equal(data.mode,'gemini')
  assert.equal(data.sources[0].title,'Education')
  const [url,opts]=call.mock.calls[0].arguments
  assert.equal(new URL(url).hostname,'generativelanguage.googleapis.com')
  assert.equal(opts.headers['x-goog-api-key'],'mock-only')
  assert.match(opts.body,/8.0\/10/)
  assert.doesNotMatch(opts.body,/volleyball|mock-only/)
  assert.doesNotMatch(JSON.stringify(data),/mock-only/)
})

test('validates input and falls back on service errors',async t=>{
  const call=t.mock.method(global,'fetch',async()=>{throw Error('offline')})
  assert.equal((await query('')).statusCode,400)
  assert.equal((await query('x'.repeat(351))).statusCode,400)
  assert.equal((await query('weather tomorrow')).data.mode,'offline')
  assert.equal(call.mock.callCount(),1)
  assert.equal((await query('Tell me about Om')).data.mode,'local')
  assert.equal(call.mock.callCount(),2)
})

test('general questions reach Gemini without resume data, including overlapping keywords',async t=>{
  const call=t.mock.method(global,'fetch',async()=>Response.json({
    candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({answer:'General explanation',citations:[]})}]}}]
  }))
  for (const q of ['What is the capital of France?', 'How does RAG work?', 'Explain binary search']) {
    const {data}=await query(q)
    assert.equal(data.mode,'gemini')
    assert.deepEqual(data.sources,[])
    const body=JSON.parse(call.mock.calls.at(-1).arguments[1].body)
    assert.deepEqual(JSON.parse(body.contents[0].parts[0].text),{question:q})
  }
})

test('mixed questions receive context and only selected references are shown',async t=>{
  const call=t.mock.method(global,'fetch',async()=>Response.json({
    candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({answer:'RAG retrieves relevant material. Om used SEC filings.',citations:[1,1,100]})}]}}]
  }))
  const {data}=await query('What is RAG and how did Om use it in his financial research agent?')
  assert.match(call.mock.calls[0].arguments[1].body,/SEC filings/)
  assert.equal(data.sources.length,1)
  assert.equal(data.mode,'gemini')
})

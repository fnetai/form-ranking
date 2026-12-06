# @fnet/form-ranking

The Flownet form for a question that is answered by putting things in order.

```yaml
- matters:
    form: npm:@fnet/form-ranking
    props:
      title: What matters most to you?
      description: Pick them in order.
      input:
        options: [Price, Quality, Speed, Support]
        required: true
    result: order            # ['Speed', 'Price', 'Support', 'Quality']
```

- The person picks the options one after another: the first is number 1, the next number 2.
  What is ranked stands at the top in its order; picking it again takes its number away.
- A ranked option moves a place up or down with the two buttons beside it, or with Alt and
  an arrow key.
- `max: 3` asks for a top three of a longer list; `min` for at least so many.
- The answer is a list of values, the first one first, and the result of the step.

The reference:
[.justai/expert/reference/form-ranking.md](https://github.com/fnetai/form-ranking/blob/main/.justai/expert/reference/form-ranking.md).

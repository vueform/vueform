import { createForm } from 'test-helpers'
import { nextTick } from 'vue'

describe('Vueform validation after reset', () => {
  const createNestedForm = (validateOn) => createForm({
    validateOn,
    schema: {
      flat: { type: 'text', rules: 'required' },
      outer: {
        type: 'object',
        schema: {
          child: { type: 'text', rules: 'required' },
          inner: {
            type: 'object',
            schema: {
              deep: { type: 'text', rules: 'required' },
            },
          },
        },
      },
    },
  })

  it.each(['submit', 'step', 'change'])('should validate nested fields immediately after reset with validateOn=%s', async (validateOn) => {
    const form = createNestedForm(validateOn)

    await form.vm.validate()
    expect(form.vm.el$('outer.inner.deep').invalid).toBe(true)

    form.vm.reset()
    await form.vm.validate()

    expect(form.vm.el$('flat').invalid).toBe(true)
    expect(form.vm.el$('outer.child').invalid).toBe(true)
    expect(form.vm.el$('outer.inner.deep').invalid).toBe(true)
    expect(form.vm.validated).toBe(true)
    form.unmount()
  })

  it('should clear reset suppression even if no change validator runs', async () => {
    const form = createNestedForm('submit')

    await form.vm.validate()
    form.vm.reset()
    await nextTick()

    expect(form.vm.el$('outer.inner.deep').invalid).toBe(false)
    expect(form.vm.el$('outer').resetting).toBe(false)
    expect(form.vm.el$('outer.inner').resetting).toBe(false)

    await form.vm.validate()
    expect(form.vm.el$('outer.inner.deep').invalid).toBe(true)
    form.unmount()
  })

  it('should not validate a required field automatically when reset changes its value', async () => {
    const form = createNestedForm('change')

    form.vm.el$('outer.inner.deep').update('value')
    await nextTick()
    await form.vm.validate()
    expect(form.vm.el$('outer.inner.deep').invalid).toBe(false)

    form.vm.reset()
    await nextTick()

    expect(form.vm.el$('outer.inner.deep').invalid).toBe(false)
    await form.vm.validate()
    expect(form.vm.el$('outer.inner.deep').invalid).toBe(true)
    form.unmount()
  })
})

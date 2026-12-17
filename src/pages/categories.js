import { useEffect, useState } from 'react'
import { App, Button, Col, ColorPicker, Empty, Form, Input, Modal, Popconfirm, Row, Segmented, Space } from 'antd'
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi'
import { deleteCategory, saveCategory } from '@/apis/moneyAPI'
import useLookups from '@/components/useLookups'
import styles from '@/styles/dashboard.module.css'

const PRESETS = ['#1f8a5b', '#3a6ea5', '#f2b33d', '#00b894', '#e17055', '#fdcb6e', '#fd79a8', '#e84393', '#74b9ff', '#55efc4', '#8a9a95']

export default function CategoriesPage() {
  const { message } = App.useApp()
  const { categories, reload } = useLookups()
  const [editing, setEditing] = useState(undefined)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    if (editing === undefined) return
    form.resetFields()
    form.setFieldsValue(editing?.id ? editing : { type: editing?.type || 'EXPENSE', color: PRESETS[0] })
  }, [editing, form])

  const submit = async (values) => {
    setSaving(true)
    try {
      const color = typeof values.color === 'string' ? values.color : values.color?.toHexString()
      await saveCategory({ ...values, color }, editing?.id)
      message.success(editing?.id ? 'Category updated' : 'Category added')
      setEditing(undefined)
      reload()
    } catch (e) {
      message.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    try {
      await deleteCategory(id)
      message.success('Category deleted')
      reload()
    } catch (e) {
      message.error(e.message)
    }
  }

  const column = (type, title) => {
    const list = categories.filter((c) => c.type === type)
    return (
      <Col xs={24} lg={12}>
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>{title}</h2>
            <Button type="text" icon={<FiPlus />} onClick={() => setEditing({ type })}>
              Add
            </Button>
          </div>
          {list.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />}
          {list.map((c) => (
            <div key={c.id} className={styles.txRow}>
              <span style={{ width: 12, height: 12, borderRadius: 6, background: c.color, flexShrink: 0 }} />
              <div className={styles.txMain}>
                <div className={styles.txTitle}>{c.name}</div>
              </div>
              <Button type="text" icon={<FiEdit2 />} aria-label={`Edit ${c.name}`} onClick={() => setEditing(c)} />
              <Popconfirm
                title={`Delete ${c.name}?`}
                description="Only categories without transactions can be deleted."
                okText="Delete"
                okButtonProps={{ danger: true }}
                onConfirm={() => remove(c.id)}
              >
                <Button type="text" danger icon={<FiTrash2 />} aria-label={`Delete ${c.name}`} />
              </Popconfirm>
            </div>
          ))}
        </section>
      </Col>
    )
  }

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        {column('EXPENSE', 'Spending')}
        {column('INCOME', 'Income')}
      </Row>

      <Modal
        title={editing?.id ? 'Edit category' : 'Add category'}
        open={editing !== undefined}
        onCancel={() => setEditing(undefined)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText={editing?.id ? 'Save' : 'Add'}
      >
        <Form form={form} layout="vertical" onFinish={submit} requiredMark={false}>
          <Form.Item name="type" label="Type">
            <Segmented
              block
              options={[
                { value: 'EXPENSE', label: 'Expense' },
                { value: 'INCOME', label: 'Income' },
              ]}
            />
          </Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true, whitespace: true, message: 'Enter a name' }]}>
            <Input maxLength={50} />
          </Form.Item>
          <Form.Item name="color" label="Color">
            <ColorPicker disabledAlpha presets={[{ label: 'Suggested', colors: PRESETS }]} />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  )
}

CategoriesPage.title = 'Categories'

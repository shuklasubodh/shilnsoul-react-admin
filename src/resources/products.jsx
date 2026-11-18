/* eslint-disable react-refresh/only-export-components */
import {
  BooleanField, BooleanInput, BulkDeleteButton, Create, CreateButton, Datagrid, DeleteButton, Edit, EditButton, FormDataConsumer, FunctionField,
  List, NumberField, NumberInput, ReferenceField, ReferenceInput, required,
  SaveButton, SearchInput, SelectField, SelectInput, Show, SimpleForm, SimpleShowLayout, TextField, TextInput,
  Toolbar, TopToolbar, useDataProvider, useNotify, useRecordContext, WrapperField,
} from 'react-admin'
import { useRef } from 'react'
import { Box, Button, ImageList, ImageListItem, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import DescriptionIcon from '@mui/icons-material/Description'
import { ScopePanel } from '../Dashboard'
import { BulkUploadButton } from '../BulkUploadButton'
import { ProductRelatedFields } from '../ProductRelatedFields'
import { ProductImageUploadButton } from '../ProductImageUploadButton'

const LATEST_CHOICES = [{ id: 'T', name: 'Yes' }, { id: 'F', name: 'No' }]
const VARIANT_TYPE_CHOICES = [
  { id: 'NONE', name: 'None' },
  { id: 'COLOR', name: 'Color' },
  { id: 'SIZE', name: 'Size' },
  { id: 'BOTH', name: 'Color and Size' },
]

const ProductActions = () => {
  const navigate = useNavigate()
  return <TopToolbar><Button startIcon={<DescriptionIcon />} onClick={() => navigate('/product-descriptions')}>Upload descriptions</Button><ProductImageUploadButton /><BulkUploadButton mode="products" /><CreateButton label="Add product" /></TopToolbar>
}
const ProductBulkActions = () => <BulkDeleteButton mutationMode="pessimistic" />
const ProductEmpty = () => (
  <Stack alignItems="center" spacing={2} sx={{ py: 8 }}>
    <Typography variant="h5">No products yet</Typography>
    <Typography color="text.secondary">Upload a spreadsheet or add a product manually.</Typography>
    <Stack direction="row" spacing={1}>
      <ProductImageUploadButton />
      <BulkUploadButton mode="products" />
      <CreateButton label="Add product" />
    </Stack>
  </Stack>
)

const ProductList = () => (
  <List
    actions={<ProductActions />}
    empty={<ProductEmpty />}
    filters={[
      <SearchInput key="search" source="q" placeholder="Search products" alwaysOn />,
      <ReferenceInput key="category" source="category_id" reference="categories" label="Category" alwaysOn>
        <SelectInput optionText="name" label="Category" />
      </ReferenceInput>,
      <SelectInput key="status" source="catalogue_status" label="Status" alwaysOn
        choices={[{ id: 'active', name: 'Active' }, { id: 'inactive', name: 'Inactive' }, { id: 'deleted', name: 'Deleted' }]}
        emptyText="All statuses" />,
    ]}
    sort={{ field: 'id', order: 'ASC' }}
  >
    <Box>
      <Datagrid bulkActionButtons={<ProductBulkActions />} rowClick={false}>
        <TextField source="sku" label="SKU" /><TextField source="name" /><TextField source="slug" />
        <NumberField source="price" options={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
        <NumberField source="stock_quantity" label="Stock" />
        <SelectField source="variant_type" label="Options" choices={VARIANT_TYPE_CHOICES} />
        <FunctionField label="Latest" render={(record) => record.latest === 'T' ? 'Yes' : 'No'} />
        <FunctionField label="Status" render={(record) => record.deleted_at ? 'Deleted' : record.is_active ? 'Active' : 'Inactive'} />
        <WrapperField label="Actions"><ProductRowActions /></WrapperField>
      </Datagrid>
      <ScopePanel />
    </Box>
  </List>
)

const ProductRowActions = () => {
  const record = useRecordContext()
  return record?.deleted_at ? <Typography color="text.secondary">Deleted</Typography> : <><EditButton label="Edit" /><DeleteButton label="Delete" mutationMode="pessimistic" /></>
}

const ProductEditToolbar = () => {
  const navigate = useNavigate()

  return (
    <Toolbar>
      <SaveButton alwaysEnable label="Save All" />
      <Button type="button" onClick={() => navigate('/products')}>Cancel</Button>
    </Toolbar>
  )
}

const ProductForm = ({ toolbar, relatedRef, onSubmit }) => (
  <SimpleForm toolbar={toolbar} onSubmit={onSubmit}>
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, columnGap: 2, rowGap: 1, width: '100%', maxWidth: 1200, alignItems: 'start' }}>
      <TextInput source="name" validate={required()} fullWidth />
      <TextInput source="slug" fullWidth />
      <TextInput source="sku" validate={required()} fullWidth />
      <ReferenceInput source="category_id" reference="categories"><SelectInput optionText="name" validate={required()} fullWidth /></ReferenceInput>
      <TextInput source="description" label="Supplier Name" fullWidth />
      <TextInput source="place" label="Place" fullWidth />
      <TextInput source="dimension" label="Dimension" fullWidth />
      <NumberInput source="price" min={0} validate={required()} fullWidth />
      <NumberInput source="stock_quantity" min={0} defaultValue={0} fullWidth />
      <TextInput source="image_url" type="url" fullWidth />
      <SelectInput source="latest" label="Latest product" choices={LATEST_CHOICES} defaultValue="F" fullWidth />
      <SelectInput source="variant_type" label="Catalogue options" choices={VARIANT_TYPE_CHOICES} defaultValue="NONE" validate={required()} helperText="Controls whether customers choose color, size, both, or neither." fullWidth />
      <BooleanInput source="optimize_for_mobile" label="Optimize product images for mobile (required)" defaultValue validate={(value) => value === true ? undefined : 'Mobile image optimization is required'} />
      <BooleanInput source="is_active" label="Active" defaultValue helperText="Inactive products remain visible to admins and are hidden from customers." />
    </Box>
    <FormDataConsumer>
      {({ formData }) => (
        <ProductRelatedFields ref={relatedRef} editableColors stockQuantity={formData.stock_quantity} variantType={formData.variant_type || 'NONE'} />
      )}
    </FormDataConsumer>
  </SimpleForm>
)

const ProductEditForm = () => {
  const relatedRef = useRef(null)
  const dataProvider = useDataProvider()
  const notify = useNotify()
  const record = useRecordContext()
  const navigate = useNavigate()

  const saveProductAndRelatedRecords = async (values) => {
    try {
      await dataProvider.update('products', {
        id: record.id,
        data: values,
        previousData: record,
      })
      await relatedRef.current?.saveAll()
      notify('Product, description and variants updated.', { type: 'success' })
      navigate('/products')
    } catch (error) {
      notify(error?.message || 'Product could not be updated.', { type: 'error' })
    }
  }

  return <ProductForm toolbar={<ProductEditToolbar />} relatedRef={relatedRef} onSubmit={saveProductAndRelatedRecords} />
}

const ProductShow = () => (
  <Show><SimpleShowLayout>
    <TextField source="id" /><FunctionField label="Images" render={(record) => <ImageList cols={4} sx={{ maxWidth: 720 }}>
      {(record.images?.length ? record.images : record.image_url ? [record.image_url] : []).map((url) => <ImageListItem key={url}><img src={url} alt={record.name} loading="lazy" /></ImageListItem>)}
    </ImageList>} /><TextField source="name" />
    <TextField source="slug" /><TextField source="sku" /><ReferenceField source="category_id" reference="categories" /><TextField source="description" label="Supplier Name" /><TextField source="place" label="Place" /><TextField source="dimension" label="Dimension" />
    <SelectField source="variant_type" label="Catalogue options" choices={VARIANT_TYPE_CHOICES} /><ProductRelatedFields /><NumberField source="price" /><NumberField source="stock_quantity" /><TextField source="latest" label="Latest" /><BooleanField source="is_active" /><FunctionField label="Status" render={(record) => record.deleted_at ? 'Deleted' : record.is_active ? 'Active' : 'Inactive'} />
  </SimpleShowLayout></Show>
)

export const productResource = {
  list: ProductList,
  create: () => <Create><ProductForm /></Create>,
  edit: () => <Edit mutationMode="pessimistic"><ProductEditForm /></Edit>,
  show: ProductShow,
}

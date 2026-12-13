const { randomUUID } = require('node:crypto');
const categories = ['Bracelets','Necklaces','Earrings','Other'];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function fail(message,status=400){const error=new Error(message);error.status=status;throw error;}
function cleanText(value,max,required=false){if(typeof value!=='string'||value.length>max|| (required&&!value.trim()))fail('Check the product name and description.');return value.trim();}
function integer(value,min,max){if(!Number.isSafeInteger(value)||value<min||value>max)fail('Enter a valid price or quantity.');return value;}
function photos(value){if(!Array.isArray(value)||value.length>3)fail('Choose up to three photos.');return value.map(s=>{if(typeof s!=='string'||s.length>700000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(s))fail('Upload valid JPEG photos.');const bytes=Buffer.from(s.slice(23),'base64');if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)fail('Invalid JPEG photograph.');return s;});}
function product(body){if(!categories.includes(body.category))fail('Choose a category.');if(typeof body.published!=='boolean')fail('Choose draft or published.');return {name:cleanText(body.name,120,true),description:cleanText(body.description||'',2000),category:body.category,priceCents:integer(body.priceCents,0,1000000),quantity:integer(body.quantity,0,10000),published:body.published,photos:body.photos===undefined?undefined:photos(body.photos)};}
function validatePublish(p,photoCount){if(p.published&&(p.priceCents<1||photoCount<1))fail('A published piece needs a price and at least one photograph.');}
const schema=`
CREATE TABLE IF NOT EXISTS ap_products (
 id uuid PRIMARY KEY, name text NOT NULL, description text NOT NULL DEFAULT '',
 category text NOT NULL CHECK(category IN ('Bracelets','Necklaces','Earrings','Other')),
 price_cents integer NOT NULL CHECK(price_cents>=0 AND price_cents<=1000000),
 quantity integer NOT NULL CHECK(quantity>=0 AND quantity<=10000),
 published boolean NOT NULL DEFAULT false, photos jsonb NOT NULL DEFAULT '[]'::jsonb,
 version integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ap_market_sales (
 id uuid PRIMARY KEY, product_id uuid NOT NULL REFERENCES ap_products(id),
 quantity integer NOT NULL CHECK(quantity>0), total_cents integer NOT NULL CHECK(total_cents>=0),
 product_name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ap_market_sales_created ON ap_market_sales(created_at);
ALTER TABLE ap_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE ap_market_sales ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE ap_products,ap_market_sales FROM PUBLIC;
DO $ap$ DECLARE r text; BEGIN FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=r) THEN
EXECUTE format('REVOKE ALL ON TABLE ap_products,ap_market_sales FROM %I',r);
END IF; END LOOP; END $ap$;
`;
function serialize(row){const {photos,photo_count,...rest}=row;return {...rest,photo_count:Number(photo_count??(photos||[]).length)};}
module.exports={categories,uuid,fail,integer,product,validatePublish,schema,serialize,randomUUID};

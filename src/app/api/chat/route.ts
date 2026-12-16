import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchParts, normalizeSearch } from "@/lib/catalog";
import { getBrands, getCategories, getFaqGroups, getGuides, getPlatforms, getLlmsContent } from "@/lib/data";
import { getSiteConfig } from "@/lib/data";
import { allowRateLimit, requestIp } from "@/lib/security";
export const dynamic = "force-dynamic";
const schema=z.object({message:z.string().trim().min(2).max(500)}).strict();

export async function POST(request:NextRequest){
  const rate=allowRateLimit(`chat:${requestIp(request)}`,30,60_000);
  if(!rate.allowed)return NextResponse.json({error:"Assistant temporarily unavailable"},{status:429,headers:{"Retry-After":String(rate.retryAfterSeconds)}});
  let body:unknown;try{body=await request.json()}catch{return NextResponse.json({error:"Invalid request"},{status:400})}
  const parsed=schema.safeParse(body);if(!parsed.success)return NextResponse.json({error:"Invalid request"},{status:400});
  const message=parsed.data.message.replace(/[\u0000-\u001F\u007F]/g,"").trim().slice(0,500);const q=normalizeSearch(message);
  const [matches,brands,categories,platforms,guides,faqGroups,llmsContent,site]=await Promise.all([searchParts(message,5),getBrands(),getCategories(),getPlatforms(),getGuides(),getFaqGroups(),getLlmsContent(),getSiteConfig()]);
  if(/\b(price|pricing|cost|stock|inventory|quantity|in stock|lead time|delivery time|certification|certificate)\b/.test(q)){
    const part = matches[0];
    return NextResponse.json({answer:"Pricing, live stock, lead time, certification and document availability are not displayed as live website information. Those details are confirmed for the individual requirement by quote. Share the part number and application details to start a sourcing request.",sources:[{label:"Request a quote",href:"/contact"},...(part?[{label:`${part.partNumber} part reference`,href:`/parts/${part.slug}`}]:[])],...(part?{rfqEntityId:part.partNumber,rfqBrand:part.brandName}:{})},{headers:{"Cache-Control":"no-store"}});
  }
  const siteContext = site.name;
  const catalogueDescription = llmsContent.split("\n").find((line)=>line.startsWith("> "))?.slice(2) ?? "Quote-based industrial parts catalogue";
  const sources:{label:string;href:string}[]=[];let answer="";let rfqEntityId="";let rfqBrand="";
  const exact=matches.find((part)=>normalizeSearch(part.partNumber)===q||normalizeSearch(part.id)===q||normalizeSearch(part.slug)===q);
  if(exact){
    answer=`${siteContext} lists ${exact.partNumber} (${exact.title}) under ${exact.brandName}, in ${exact.categoryName}. Availability, fitment, condition, pricing, lead time and documentation are confirmed by quote.`;
    sources.push({label:`${exact.partNumber} part details`,href:`/parts/${exact.slug}`},{label:`${exact.brandName} catalogue`,href:`/brands/${exact.brandSlug}`});rfqEntityId=exact.partNumber;rfqBrand=exact.brandName;
  } else if(matches.length){
    const top=matches.slice(0,3);answer=`I found part references related to “${message}”. The closest match is ${top[0].partNumber} (${top[0].title}) by ${top[0].brandName}. Review the part details and share the equipment context to confirm the correct component. Fitment and availability are confirmed by quote.`;
    top.slice(0,3).forEach((part)=>sources.push({label:`${part.partNumber} · ${part.brandName}`,href:`/parts/${part.slug}`}));rfqEntityId=top[0].partNumber;rfqBrand=top[0].brandName;
  } else {
    const brand=brands.find((item)=>normalizeSearch(item.name)===q||item.aliases.some((alias)=>normalizeSearch(alias)===q));
    const category=categories.find((item)=>normalizeSearch(item.name)===q||normalizeSearch(item.slug)===q);
    const platform=platforms.find((item)=>normalizeSearch(item.name)===q||normalizeSearch(item.slug)===q);
    const guide=guides.find((item)=>normalizeSearch(item.title).includes(q)||q.includes(normalizeSearch(item.title)));
    const allFaqs=[...(faqGroups.home??[]),...(faqGroups.default??[])];const faq=allFaqs.find((item)=>normalizeSearch(item.question).includes(q)||normalizeSearch(item.answer).includes(q));
    if(brand){answer=`Browse component references associated with ${brand.name} using the complete part number and equipment details. Open the manufacturer page to review related parts. Fitment, condition and availability are confirmed by quote.`;sources.push({label:`${brand.name} brand page`,href:`/brands/${brand.slug}`});}
    else if(category){answer=`Explore ${category.name} components for industrial equipment and maintenance requirements. Search by manufacturer or part number, then include the equipment details when requesting a quote.`;sources.push({label:`${category.name} parts`,href:`/categories/${category.slug}`});}
    else if(platform){answer=`The ${platform.name} page brings together component references associated with that equipment family. Check the exact identifiers and share the model or configuration when requesting a quote. Fitment and availability are confirmed by quote.`;sources.push({label:`${platform.name} platform`,href:`/platforms/${platform.slug}`});}
    else if(guide){answer=guide.contentStatus==="READY"?`${guide.excerpt} Part-specific details are confirmed by quote.`:`${guide.title} is a planned guide topic. Its full technical content is pending review; part-specific details are confirmed by quote.`;sources.push({label:guide.title,href:`/blog/${guide.slug}`});}
    else if(faq){answer=`${faq.answer} Part-specific availability and commercial details are confirmed by quote.`;sources.push({label:"FAQs",href:"/faq"});}
    else {answer=`${catalogueDescription} Search by OEM part number, manufacturer, equipment platform or component type, or send the reference for a quote review. Fitment, condition, availability and commercial details are confirmed by quote.`;sources.push({label:"Browse parts",href:"/parts"},{label:"Request a quote",href:"/contact"});rfqEntityId=message.slice(0,120);}
  }
  return NextResponse.json({answer,sources:sources.slice(0,3),...(rfqEntityId?{rfqEntityId}:{}),...(rfqBrand?{rfqBrand}:{})},{headers:{"Cache-Control":"no-store"}});
}

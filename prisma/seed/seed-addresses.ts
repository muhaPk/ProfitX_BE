import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const addresses = ['bc1qt5lq9xc5jyakwchux96nvpv5x5zrf6pysrls8j', 'bc1qt4erguqmqtqnjwh66c6ug4m4a38duhr9suh3wy', 'bc1qgvgvywwcy2c4mh3twdg68z3w45v54xnc53lmdy', 'bc1qpjz4aanlvszhn6xgxxmyj4x6ctcq384qkkykk4', 'bc1qt3m8av6ymq0mgz260yfz62nedhupvawu534spq', 'bc1qr5sh4espxn0wyg3p3ts9frhj8feudkkgyq3agw', 'bc1q3uxedfqjwh7d4m49kq3gexkgclkc7tk6sypx6t', 'bc1qmvp2t348d4aedt6ujd8glmt77te8x7egt5xz5v', 'bc1qxzd0y3ywz2h9wq3npvzcxzpj6ucfwmwfmk07qs', 'bc1q533te2hnccucqhx0gvtjwk3hhkh7ds0etg58tr', 'bc1qe843z5f4kdc8hgkvu053uklgsg3ruadzm3v07w', 'bc1qnu83nd56x5grzrlcczvhz0s65q7stwqjfhd0t8', 'bc1q25h66uweuzz0wlcp0d73f6cclj65e2n5mc7dn7', 'bc1qpl8mcs70ncydkwtnlyzgfn5jqkczyl2663cpz9', 'bc1qq845j4atd7z67zz64lh2eh5g8luanythfcutq4', 'bc1qv2hdr4jwyxxgpj0asjpxduxluqga2z0acedlc4', 'bc1qezrdmckv6zmqqrzqskurkfgwflgk2z2ju9chad', 'bc1qgvxkp76gc2xgdk2qvspy2tky5sdp7euqn9eack', 'bc1qya9sd62t33dc3llz0hssakdxp3z3quwsl6leh4', 'bc1qje2mlxdz425jesx2gk6z65ykqy04m8ctmf7chz', 'bc1qaez86vvungxrt50lncdt4ff22d9u4yqsttd8tm', 'bc1q6m9d6pg8mkvvpnl76ks4maeg260fw7fc9mu2hq', 'bc1qxj45pm63k6ad7acg48p2ctngn58urce5535nvc', 'bc1qlhvf7wmfftww2vz8krrm75dzfneutjtj2gap9r', 'bc1qs080rw59ytta609xxevslzhewm6j7puywlg80q', 'bc1qeesmk0244jtu25ynkzswzeff9tw2reca2r2msx', 'bc1qlqf3ez5p59usg3u2k557htzl54m5dgzk362xe5', 'bc1qu6udkq7uxfghj6fxyq6ulxn5jw5zna7ah6tvcu', 'bc1ql4rejfht2hkq2930x5nje86pr0573gxjj5zy52', 'bc1qpkjeu74estj29t2kx4h8qm7xqu70pu5jn7ev35', 'bc1qh8c9gw83almfvnge5ue8ghqktc3j8mdf83j6tj', 'bc1qc7nprfjykwsssearv3dg89dmkqfxhhexglpgte', 'bc1q3s7pqpqx2np7m3v69st5mxvvus2vqggu3h7s8z', 'bc1qy5phr5n5nnstzc6znzel00rat96ysadd466e6l', 'bc1qjnwv0ne0dw4xkujvuv88fe3xu5xv0ttd5dqkhe', 'bc1qhpdgluxhzzw68qv97j949ukd5qecu7pfy78w9p', 'bc1q9p3w8nfjznmcr6zrc7m8pz3h7cu6543xz599m3', 'bc1quxaxvq6a2apf3aj6u4al8y7djhvkgpmhuedmr6', 'bc1q92epryhh65luzf83nn2xtezmz6yhzdywsrz306', 'bc1qm00hwp2unmr78fj39wcuvm6zhtyktd0zte5z9w', 'bc1q8rtrxqc4lxqxjnrn7rhss8vvvqsjx33y9jq2en', 'bc1q0f5rs9cyrg8p39jz7j2pxp2r7r6a6d3gszcvx2', 'bc1q8wgwprlk4jpz0y6ekwyshhqexfzgarera4thtu', 'bc1qzj53ed7795rjhlnj9l8zk8scg2e95zjhqd78zq', 'bc1q598kh0ml2ehrwh9u6nc0u76tgcxydwxjg86yvu', 'bc1q78g2v5gfwqy8evzlsyqwrxq7lu3sxvjvvaggkz', 'bc1q9v8ymqsaq29vmp3q7ez22qm7xqyhashpkmp4q6', 'bc1q3pk3xnw74ffh9rjm0mxsy5spkhmge5vzrhvwrt', 'bc1q3jr3q4zjxvsxgujywjqp5xc2844cdzlcdpukv6', 'bc1qjln4v2cs8x2hgred4wmk85vtxrymm6vasvm944', 'bc1q3sljfkefnsd044dt4v0ljkpggh7an2420tagl3', 'bc1q5fqqeyrrzt3ekteae2trk4jkvkae79053maaap', 'bc1qn0tm79ng3mw4ngeyngfq4r0nxv2lvdeqzvlgym', 'bc1qmqr83pzz5x8ang0p788eqzxdekar6s90ausvmv', 'bc1qm8jw4ayfv7y6yrh39ahlgvazj83ld5vqh2yhe8', 'bc1qfxxev36n8tezwvlvjl9z7pdjnj3qn67dqza0hf', 'bc1qaltctsuw48d589x2k6we7fckstujmmauw3pylj', 'bc1quh9td2mzdpw7u6dppf9jzwv3qay64efwafh06k', 'bc1q73xgewwnjsncfy2uwsr6ws8xj3a8x86czzt27y', 'bc1q02t8p7atsjcrzyjez4wrq04l4u5jzge6yy2van', 'bc1q3lnmn07vxpyq2g9k0x60gwurrk7z42ewsypvvv', 'bc1q2c7ga86khcj7nh70uqulc06kkv0cfyura647hr', 'bc1q47vde0yet6aczjazv4l2fzmqx2yh04raxvcqw9', 'bc1q20fpe2a4apmmjf7p80zpsh6dhz64gxkg2eg2ky', 'bc1qkfxwawa8fh57kth94l0r9khmuz9wl3m9pvddcn', 'bc1qa6tl8ws6p0gmqmy36m9chknqwma3w345n7qvsz', 'bc1qxeean44rkrsxy7j36dk4m9he4plkdkszelf33x', 'bc1qen6xyxfw9m7nvnc42hmjvehvd3qzkwkwa8lzpz', 'bc1q0x8dduj89utfj6vvfzwxy5tcje6cn73z46h9wx', 'bc1qgu8tvnv9vcqgfj37ufqn4jq8rgxmgngt0fhehy', 'bc1q0shp9tgrn28m23yqgjc85x2hzkjsfl6pysznhl', 'bc1q39akxenq9xka6etxqpullkhegjyj2gfaswqlg5', 'bc1qhuh9clfzerdcaw0mtfwhamf0y5tfazjkk6u9hk', 'bc1qwankdmkqrgqg0x0wmmyamm8h39agwwk4jad3ff', 'bc1q5a20n0ghj6074t0nu4j6m437m8qmcv6430eyu0', 'bc1q2xj8w66mqu3tp0ze7pahfmmyemnzx7ppdpe3p8', 'bc1qr9g6zt2f3w0vv83cnq84567xz7yv7yh8uq4qfa', 'bc1qzlet9yhskt44wwxn2jew8xjujwqtf6hhv2slyn', 'bc1qvwsz0d0spx34kcctsf3fpjmv7gfzeylhss5hz6', 'bc1q9rnuhh77hge740huqmg0w5qd7pgj9c389gpxze', 'bc1qun8vmkdkyzm53x4tq9ycdw3gxx2409sfhe6kxr', 'bc1q0ek5xhy6lpfpfkszh44mu0yqdv7ykq43qt3n03', 'bc1qu9w6fztmh68k530zh770evzqxc8p7zucchkake', 'bc1q3kqxlyn82mk6ssn043netz3h2f8u7ecrrq6x3h', 'bc1qfm484j3h0p7rpumhx70cfuwkcv07qjerz38sya', 'bc1qynzfgj3wgjes6maje8rjg7ep4f2nvy2a4c7ncs', 'bc1q7ujx22lvq0jkua4cu98ppf9u90lscmsulh74sa', 'bc1qgdsz4l0qzqkuew77a5re6jgwcdr7f90d4wanju', 'bc1qjm4w0y83aj2my2sqdck8dj2ywxec443swh852t', 'bc1qxtztdzp2g2ehq62s679nykfnymlf5sw79vqk8h', 'bc1qnyusrn0at5352wpzdwv7cpzlp85qfqzmll07px', 'bc1qgcq0zg6kaxr6scm4g2vvytjaf0w6kk0nddmr54', 'bc1qqya0cehkqtxdkyk309p8c54vhrlxsync67gw9r', 'bc1q788glyycpuajpv2xkdm6mtphahyg2q54cdk8pw', 'bc1qmalsnqeal6rqhmjjzkut9da40umxkpvg0ddnlp', 'bc1qy70hq7qz0qvzszye2zzsf9mcr38kpf96r3uyq8', 'bc1q0jzw3tg5vp0fxg7pyv964xhn9jwkjlnj2emr4w', 'bc1qkh720rxeglghzxmn33zvk2mzss7xd6yw8lggp8', 'bc1qcrhpneuksta9q3yecdzggwdt0cw63vz4f8ynv4', 'bc1qrmft0dv6d9935wc3maheul9kw2da35ad4xpvxz', 'bc1qlz0g4p9wm5dklv98ngyls4qh2s29fec2ephxh7', 'bc1q0r426r8ur96mz7mg57y3ajx75jtj0u8tzzqmxf', 'bc1que8vtf6zp4panttdkrwjje4yhptz27j62cxujr', 'bc1q6220p309vs89d8zr7q9s7n8c7nsp554e93mpxn', 'bc1qwn88apa94yxws6lq5jfw7xw3wckj074ql0ge3z', 'bc1qmkr7am77kxvam9jn97s8uy0ujmgx7htcdazrah', 'bc1q77h0mwa33mwdwkaepwxm7mpna4xkl02d2r9h4h', 'bc1qnsvhu43rh64rxagrxpe5ewdqn0plqwwckkz3ms', 'bc1qwqd0dgxswm0cwdesvanwgx4la89vw6w0k5e260', 'bc1q2vap4eg30vpscwagycs5q22yjysg5yvxvhduy2']
.map(addr => ({
  address: addr,
  status: false,
  user_id: null,
}));

async function main() {
  await prisma.addresses.createMany({
    data: addresses,
    skipDuplicates: true,
  });
  console.log('✅ Addresses seeded');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

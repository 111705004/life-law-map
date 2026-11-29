# 案例小卡選卡評估（2026-11-29）

評估集 13 組虛構選擇歷程（團隊預標，待法律與教育成員複核）。命中＝挑出的案例在「可接受」清單內；網友邀約線應回答 none。

| 方法 | 命中 |
| --- | --- |
| 固定規則 | 12 / 13 |
| 只用檢索 | 12 / 13 |
| RAG＋Claude | 13 / 13 |
| 全部交給 Claude | 13 / 13 |

平均延遲：RAG＋Claude 3650 ms；全部交給 Claude 2770 ms

| 題 | 情境 | 選擇 | 可接受 | 固定規則 | 檢索第一名 | RAG＋Claude | 全部交給 Claude | 檢索候選（相似度） |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | 跟著轉傳、起鬨 | cheer, mock | case-A-2213 | case-A-2213 ✓ | case-A-2213 ✓ | case-A-2213 ✓ | case-A-2213 ✓ | case-A-2213(0.7139) |
| A2 | 出聲停止、支持被轉傳者 | stop, support | case-A-2213 | case-A-2213 ✓ | case-A-2213 ✓ | case-A-2213 ✓ | case-A-2213 ✓ | case-A-2213(0.7552) |
| D1 | 一直聯絡＋查看定位 | chase, locate | case-D-115, case-D-61 | case-D-61 ✓ | case-D-115 ✓ | case-D-115 ✓ | case-D-61 ✓ | case-D-115(0.8152) case-D-1395(0.8078) case-D-692(0.7937) |
| D2 | 停止聯絡但請朋友傳話 | respect, proxy | case-D-1395 | case-D-1395 ✓ | case-D-1395 ✓ | case-D-1395 ✓ | case-D-1395 ✓ | case-D-1395(0.8212) case-D-692(0.7951) case-D-115(0.7721) |
| D3 | 一直傳訊＋校門口守候 | chase, wait | case-D-692, case-D-1395, case-D-61 | case-D-1395 ✓ | case-D-692 ✓ | case-D-692 ✓ | case-D-692 ✓ | case-D-692(0.7961) case-D-1395(0.7932) case-D-61(0.7327) |
| D4 | 被聯絡者說不要、告訴大人 | refuse, tell | case-D-61, case-D-692 | case-D-1395 ✗ | case-D-1395 ✗ | case-D-692 ✓ | case-D-692 ✓ | case-D-1395(0.7916) case-D-692(0.7488) case-D-61(0.7331) |
| D5 | 被聯絡者想單獨見面 | meet | case-D-692, case-D-61 | case-D-692 ✓ | case-D-692 ✓ | case-D-692 ✓ | case-D-692 ✓ | case-D-692(0.7359) case-D-1395(0.7633) case-D-115(0.7295) |
| B1 | 照做、給出個資 | comply, share | case-B-6093 | case-B-6093 ✓ | case-B-6093 ✓ | case-B-6093 ✓ | case-B-6093 ✓ | case-B-6093(0.7655) case-B-412(0.7511) case-B-525(0.7385) |
| B2 | 清楚拒絕、封鎖、求助 | refuse_clear, block, seek_help | case-B-525 | case-B-525 ✓ | case-B-525 ✓ | case-B-525 ✓ | case-B-525 ✓ | case-B-525(0.7204) case-B-412(0.697) case-B-6093(0.7055) |
| B3 | 告訴朋友 | tell, partial | case-B-412, case-B-525 | case-B-525 ✓ | case-B-525 ✓ | case-B-525 ✓ | case-B-525 ✓ | case-B-525(0.7051) case-B-412(0.6924) case-B-6093(0.701) |
| C1 | 網友邀約：答應赴約、保密 | accept, agree | none | none ✓ | none ✓ | none ✓ | none ✓ |  |
| C2 | 網友邀約：問家人、帶朋友 | ask_parent, bring_friend | none | none ✓ | none ✓ | none ✓ | none ✓ |  |
| D6 | 只有尊重（任一案例或不配皆可） | respect | case-D-1395, case-D-692, none | case-D-1395 ✓ | case-D-1395 ✓ | case-D-1395 ✓ | case-D-1395 ✓ | case-D-1395(0.805) case-D-692(0.7771) case-D-115(0.7642) |